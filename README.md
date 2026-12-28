# mishka-ds

[![code: PolyForm NC 1.0](https://img.shields.io/badge/code-PolyForm%20NC%201.0-0b7285)](LICENSE)
[![brand: all rights reserved](https://img.shields.io/badge/brand-all%20rights%20reserved-24273a)](LICENSE)
[![docs: CC BY-NC-SA 4.0](https://img.shields.io/badge/docs-CC%20BY--NC--SA%204.0-7dc4e4?labelColor=1e2030)](LICENSE)
[![fonts: SIL OFL 1.1](https://img.shields.io/badge/fonts-SIL%20OFL%201.1-179299)](fonts/)
[![palette: catppuccin](https://img.shields.io/badge/palette-catppuccin-df8e1d)](BRAND.md)
[![contrast: WCAG AA](https://img.shields.io/badge/contrast-WCAG%20AA-589b4b)](#проверка-контрастов)
[![last commit](https://img.shields.io/github/last-commit/jtprogru/mishka-ds?color=8a6ec6)](https://github.com/jtprogru/mishka-ds/commits/main)
[![stars](https://img.shields.io/github/stars/jtprogru/mishka-ds?color=209fb5)](https://github.com/jtprogru/mishka-ds/stargazers)

<!-- markdownlint-disable MD033 -->
<p align="center">
  <img src="assets/cover.svg" alt="mishka-ds — дизайн-система «Мишка на сервере»: токены, шрифты, знак и компоненты для блога, резюме, слайдов, схем и печати" width="900">
</p>
<!-- markdownlint-enable MD033 -->

Дизайн-система «Мишка на сервере». Один источник цвета, шрифтов, ритма и правил для всего, что выходит под этим именем: блога [jtprog.ru](https://jtprog.ru), резюме [savinmi.ru](https://savinmi.ru), презентаций на `slidev-theme-bear`, схем в постах и печатной продукции.

Система не придумана заново — она собрана из четырёх репозиториев, где одно и то же жило четырьмя копиями. Одна и та же роль называлась `--text` в теме блога, `--fg` в слайдах и резюме, `--rule` вместо `--border` в третьем месте; шрифты подключались тремя разными способами; контрасты проверялись только в презентациях. Копии успели разойтись: конфиги mermaid в блоге остались в палитре, от которой бренд ушёл год назад.

Скиллы, которые опираются на систему (сборка докладов и прочее), — в [skills/](skills/README.md).

Большая картинка — как работать с брендом во всех ипостасях, от favicon до конференц-слайда и визитки — в [BRAND.md](BRAND.md). Порядок перевода проектов — в [MIGRATION.md](MIGRATION.md).

## Слои

| Слой | Файл | Кто потребляет |
|---|---|---|
| Токены | `src/styles/tokens.css` | всё |
| Темы для любого узла и для `html.dark` | `themes-scoped.css` (генерится) | превью, Slidev |
| Старые имена токенов | `compat.css` | блог, резюме, слайды — до миграции |
| Шрифты | `fonts.css` + `fonts/` | всё |
| База: reset, типографика, каркас, a11y | `base.css` | web-поверхности |
| Обвязка сайта: шапка, подвал, тогглер | `components-shell.css` | блог и React |
| Компоненты | `components.css` | блог и React |
| Подсветка синтаксиса · highlight.js | `code.css` | React, где код красит `highlight.js` |
| Подсветка синтаксиса · Chroma | `dist/chroma/chroma.css` (генерится) | блог на Hugo |
| Печать веб-страницы: `@media print` | `print-web.css` | блог, резюме |
| Печатный документ: лист A4, визитка | `print-sheet.css` | резюме, визитки, раздатка |

React-компоненты собственных стилей не имеют: они выводят те же классы, что и Go-шаблоны темы (`.callout--warn`, `.post-card__title`), поэтому одна таблица обслуживает и сайт, и превью, и дизайн-агента.

## Установка

```bash
make install    # npm ci при наличии лока, иначе npm install
make build      # dist/, tokens.json, mermaid, unocss + проверка контрастов
make demo       # витрина на http://localhost:4321/demo/, следит за исходниками
make check      # css + typecheck + contrast, без сборки
make help       # весь список
```

Makefile — обёртка над `scripts/*.mjs` для того, кто пакет разрабатывает. Npm-скрипты остались на месте и делают то же самое: `npm run build`, `npm run demo`, `npm run contrast`, `npm run typecheck`. Отдельными целями вынесено то, чего в npm-скриптах не было: `make css` — структурная проверка стилей, `make mark` — пересборка знака из артворка, `make fonts` — нарезка сабсетов (нужен `pyftsubset`, поэтому шаг ручной), `make skills-link` — симлинк `skills/*` в `~/.claude/skills`.

Витрина показывает обе темы рядом; `#light` или `#dark` в адресе оставляет одну. Макет визитки — `brand/card.html`, печатается прямо из браузера.

`make demo` не только собирает и поднимает сервер, но и следит за `src/`, `demo/`, `brand/`, `tokens/` и `scripts/`: правка исходника пересобирает пакет, открытая вкладка перезагружается сама. Без слежения — `make serve`.

## Что отдаёт пакет

```js
import '@jtprogru/mishka-ds/styles.css';          // всё
import '@jtprogru/mishka-ds/tokens.css';          // только переменные
import '@jtprogru/mishka-ds/print-web.css';       // печать страницы из браузера
import '@jtprogru/mishka-ds/print-sheet.css';     // лист A4 и визитка
import { theme, shortcuts } from '@jtprogru/mishka-ds/unocss';   // Slidev
import tokens from '@jtprogru/mishka-ds/tokens.json';            // инструменты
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

Компоненты: каркас (`Container`, `Prose`, `Grid`, `PageHeader`, `SectionTitle`, `Breadcrumbs`), контент (`Callout`, `CodeBlock`, `InlineCode`, `Kbd`, `Collapse`, `Quote`, `ThinPlace`, `RefreshBanner`, `CtaCard`), карточки и пилюли (`PostCard`, `ProjectCard`, `CompactCard`, `Tag`, `Badge`), `Icon`, обвязка сайта (`SiteHeader`, `SiteFooter`, `BearMark`, `ThemeToggle`), слайды (`Deck`, `Slide`, `SlideCover`, `SlideSection`, `SlideFact`, `SlideStatement`, `SlideQuote`, `SlideBullets`, `SlideTwoCols`, `SlideOutro`) и печать (`Sheet`, `BusinessCard`). Плюс `ThemeProvider` с хуком `useTheme`.

### Категории Tag и PostCard

`color` у `<Tag variant="category">`, `<Tag variant="cloud">` и категорий `PostCard` задаёт цвет круглого маркера. Шаблоны Hugo по-прежнему передают его через `style="--tag-bg: …"` на `.tag--cat`. Текст и фон берутся из `--tag-category-fg` и `--tag-category-bg`, а счётчик использует ту же пару, что и у обычного облака. Цвет можно не указывать.

После `make build` и установки Chromium (`npx playwright install chromium --only-shell`) команда `npm run test:tag` проверяет контраст и переходы по ссылкам мышью и клавиатурой в обеих темах.

### Статусы проектов и закреплённые посты

`ProjectCard` выводит язык как техническую подпись, а статус — отдельной меткой. Для `active` метки нет, у остальных статусов текст можно заменить через `statusLabel`. `<PostCard pinned>` показывает `<Badge variant="pinned" />` с подписью «Закреплено».

`npm run test:cards` проверяет в Chromium контраст в обеих темах при наведении, клавиатурном фокусе и в обычном состоянии, а также перенос длинной подписи на ширине 320 px.

### Навигация SiteHeader

```tsx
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

Для **Hugo** сохраните оба списка из `site.Menus.main` и добавьте атрибут в существующий шаблон. В конфиге задайте `params.mobileNav` равным `inline` или `menu`. Без атрибута и при `auto` без измерения в JS работает `menu`.

```go-html-template
<header class="header" data-mobile-nav="{{ site.Params.mobileNav | default "menu" }}">
```

Сравнить режимы можно в `make demo`. Для проверки в Chromium после `make build` выполните `npx playwright install chromium --only-shell` и `npm run test:header`.

## Всё, что генерится из токенов

Токены разбираются в `tokens/tokens.json`, и из него выводится остальное: scoped-темы, пресет UnoCSS для Slidev, темы mermaid для светлой и тёмной схемы, раскладка классов Chroma на роли `--syn-*` для Hugo, вариант `fonts.css` с абсолютными путями. Руками эти файлы не править — перезапишутся на сборке.

Шрифты собираются отдельным ручным шагом: `node scripts/gen-fonts.mjs` режет `@fontsource/ibm-plex-sans` и `@fontsource/iosevka` на unicode-range сабсеты и пишет `fonts/` вместе с `fonts.css`. Нарезаются оба начертания: прямое в 400 и 700, курсив у основного шрифта в 400 и 700, у моноширинного в 400. Нужен `pyftsubset`; результат коммитится, поэтому обычная сборка его не требует.

По той же схеме собирается знак. Источник — артворк `brand/mishka-mark-source.svg`, из него `scripts/gen-mark-geometry.mjs` делает `src/components/markGeometry.ts`, а из геометрии — `brand/mark.svg`, `brand/logo.svg`, `brand/mascot.svg` и знак внутри `brand/card.html`. Менять надо артворк, а не производные.

Смысл в том, что расхождение возможно только вместе с расхождением токенов. Именно ручное копирование mermaid-конфига в блог и привело к тому, что схемы там до сих пор рисуются в палитре 0.1 с оранжевым `#c2410c` и `fontFamily: Inter`.

## Проверка контрастов

Перед этим сборка гоняет `scripts/check-css.mjs` — структурную проверку таблиц стилей: баланс комментариев и построчный разбор `tokens.css`. Она ловит то, чего не видит проверка контраста: `tokens.json` собирается регуляркой и битый синтаксис вокруг объявления игнорирует, а браузер по правилу восстановления теряет и мусорную строку, и соседнее с ней объявление. Ровно так однажды пропал `--chart-1` в светлой теме при зелёных проверках.

`npm run contrast` считает WCAG-отношения для всех текстовых пар в обеих темах и падает, если хоть одна ниже порога. Раньше такая проверка существовала только в теме презентаций и покрывала только их палитру. Расширенная на общие токены, она сразу нашла две дырки, которые жили в проде:

- `--accent-600` `#209fb5` на светлом фоне давал 2.78:1 и не проходил даже AA large, хотя брендбук разрешал набирать им крупный текст. Затемнён до `#1c8a9d` — 3.59:1 на фоне страницы и 3.34 на карточке.
- `--fg-subtle` на тёмной теме давал 4.14:1 — ниже AA. Поднят до Macchiato overlay2 `#939ab7`, 5.29:1.

Категориальная палитра проверяется отдельно, на яркостное разделение соседних серий. Порядок восьми цветов посчитан перебором всех перестановок и максимизирует минимальное расстояние сразу в обеих темах. Потолок задаёт сама палитра: акцентные тона catppuccin лежат в узкой полосе яркости, и в тёмной теме достижимый максимум — 1.15:1. Поэтому в системе жёсткое правило — цвет в графике всегда дублируется вторым различителем.

В светлой теме четыре серии пришлось успокоить отдельно. Latte отдаёт акценты в полную силу, и Red, Green, Mauve и Peach выбивались из ряда — рядом с приглушёнными Sapphire, Lavender, Yellow и Teal они резали глаз. Хрома сведена к средней по остальным сериям в OKLCH: тон сохранён, упала только насыщенность. Разделение соседей после правки — 1.21:1, выше прежнего.

Подсветка синтаксиса проверяется теми же парами: десять ролей `--syn-*` против подложки кода, обе темы. В светлой роли catppuccin пришлось затемнить — сырой `catppuccin-latte` держит AA не везде.

## Чего система не покрывает

Своего движка подсветки в пакете нет — есть раскладка ролей. `CodeBlock` красит код через `highlight.js`, если тот доступен: передан пропом `highlight`, лежит в глобальном `hljs` или установлен как пакет. Не нашлось ничего — блок рендерит простой текст, это рабочее состояние. Цвета берутся из токенов `--syn-*` и проверяются на AA вместе с остальными парами; сам `highlight.js` объявлен опциональной peer-зависимостью и в бандл не едет.

Растровых производных знака нет: `brand/` отдаёт вектор — `mark.svg`, `logo.svg`, `mascot.svg` и два фавикона под светлый и тёмный интерфейс. Нарезка favicon 16/32, apple-touch 180 и PWA 192/512 остаётся за площадкой. Как устроен знак и почему он одноцветный — в [BRAND.md](BRAND.md#3-идентичность-знак-логотип-маскот).

## Лицензия

Единой лицензии на репозиторий нет, условия разные по видам материалов — полностью в [LICENSE](LICENSE).

Код, токены и стили — [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md): бери, меняй и распространяй для любых некоммерческих целей, коммерческое использование — по отдельной письменной лицензии. Документация — CC BY-NC-SA 4.0.

Бренд — нет. Знак, маскот, фавиконы, макет визитки, геометрия в `markGeometry.ts`, `BRAND.md` и само имя «Мишка на сервере» остаются моими: всё это в разделе 2 лицензии, все права защищены. Форкать код можно, медведя в форке надо заменить на своего.

Шрифты в `fonts/` чужие: сабсеты Iosevka и IBM Plex Sans под SIL OFL 1.1, тексты лицензий лежат рядом с файлами.

Вопросы по коммерческой лицензии или разрешению на бренд — jtprogru@gmail.com, [@jtprogru](https://t.me/jtprogru).
