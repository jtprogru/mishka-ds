# Подключение пакета

[Карта подключений](../MIGRATION.md) показывает, какие ревизии используют четыре проекта, как обновить их и откатить. Блог забирает часть стилей через тему Hugo, резюме собирает подмодуль, обе презентации закрепляют тему Slidev. Публикация в npm для этих путей не нужна.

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

[Слои CSS, роли компонентов и форматы для потребителей](styles.md) · [Сборка из исходников](development.md)

## React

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

| Назначение | Экспорты |
| --- | --- |
| Темы и [локализация](#локализация) | `ThemeProvider`, `useTheme`, `LocaleProvider`, `useLocale` |
| Каркас | `Container`, `Prose`, `Grid`, `PageHeader`, `SectionTitle`, `Breadcrumbs` |
| [Шапка](components.md#навигация-siteheader) и подвал | `SiteHeader`, `SiteFooter`, `BearMark`, `ThemeToggle` |
| [Оглавление](articles.md#длинная-статья), [архив и поиск](articles.md#архив-серия-и-поиск) | `TableOfContents`, `HeadingAnchor`, `ArticleNavigation`, `SeriesNavigation`, `Pagination`, `SearchTrigger` |
| [Врезки](components.md#врезки-callout) и [код](articles.md#код-в-технической-статье) | `Callout`, `CodeBlock`, `InlineCode`, `Kbd`, `Collapse`, `Quote`, `ThinPlace`, `RefreshBanner`, `CtaCard` |
| [Карточки и метки](components.md#карточки-публикаций) | `PostCard`, `ProjectCard`, `CompactCard`, `Tag`, `Badge` |
| Иконки | `Icon`, `iconPaths` |
| [Слайды](slides-print.md#раскадровка-deck-и-slide) | `Deck`, `Slide`, `SlideCover`, `SlideSection`, `SlideFact`, `SlideStatement`, `SlideQuote`, `SlideBullets`, `SlideTwoCols`, `SlideOutro` |
| [Печать](slides-print.md#резюме-и-печать) | `Sheet`, `BusinessCard` |

## Локализация

Без `LocaleProvider` интерфейс русский. Оберни английскую часть страницы в провайдер: он добавит `div` с `lang`, не меняя язык документа или соседних блоков. Для направления текста укажи `dir="rtl"` или `dir="ltr"`. В [витрине](demo.md) открой `/demo/?theme=light&width=320#locales`.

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

## Чего система не покрывает

Пакет не поставляет растровых производных знака: `brand/` отдаёт вектор — `mark.svg`, `logo.svg`, `mascot.svg` и два фавикона под светлый и тёмный интерфейс. Нарезка favicon 16/32, apple-touch 180 и PWA 192/512 остаётся за площадкой. Как устроен знак и почему он одноцветный — в [BRAND.md](../BRAND.md#3-идентичность-знак-логотип-маскот).

## Лицензия

Единой лицензии на репозиторий нет, условия разные по видам материалов — полностью в [LICENSE](../LICENSE).

Код, токены и стили — [PolyForm Noncommercial 1.0.0](../LICENSES/PolyForm-Noncommercial-1.0.0.md): бери, меняй и распространяй для любых некоммерческих целей, коммерческое использование — по отдельной письменной лицензии. Документация — CC BY-NC-SA 4.0.

Бренд — нет. Знак, маскот, фавиконы, макет визитки, геометрия в `markGeometry.ts`, `BRAND.md` и само имя «Мишка на сервере» остаются моими: всё это в разделе 2 лицензии, все права защищены. Форкать код можно, медведя в форке надо заменить на своего.

Шрифты в `fonts/` чужие: сабсеты Iosevka и IBM Plex Sans под SIL OFL 1.1, тексты лицензий лежат рядом с файлами.

Вопросы по коммерческой лицензии или разрешению на бренд — jtprogru@gmail.com, [@jtprogru](https://t.me/jtprogru).

[← К оглавлению](../README.md#документация)
