# Работа с mishka-ds

`@jtprogru/mishka-ds` — дизайн-система «Мишка на сервере»: токены, шрифты, знак и React-компоненты для блога (`hugo-mishka` / jtprog.ru), резюме (`savinmi.ru`, Astro), презентаций (`slidev-theme-bear`), схем mermaid и печати. Пакет собран из четырёх репозиториев, где одно и то же жило четырьмя копиями; вся архитектура подчинена тому, чтобы копии больше не появлялись.

## Команды

```bash
make install      # npm ci при наличии лока, иначе npm install
make build        # полная сборка dist/ (= npm run build)
make check        # css + typecheck + contrast, без сборки — дешёвая проверка перед коммитом
make test-browser # сборка + проверки поведения в Chromium, отдельно от make check
make test-visual  # скриншоты в Docker linux/amd64, эталоны только для чтения
make update-visual # обновить PNG после просмотра расхождений
make test-consumers # собрать четыре потребителя из MIGRATION.md во временных клонах
make demo         # сборка + витрина на http://localhost:4321/demo/ с watch и live reload
make serve        # витрина без пересборки и без watch
make css          # структура CSS, начертания, соответствие fonts.css и WOFF2
make contrast     # scripts/check-contrast.mjs — WCAG-пары в обеих темах
make typecheck    # tsc --noEmit
make tokens       # только tokens/tokens.json
make cover        # обложка SVG и, при наличии rsvg-convert, PNG
make mark         # пересобрать знак из brand/mishka-mark-source.svg
make fonts        # нарезка сабсетов шрифтов, ручной шаг, нужен pyftsubset
make skills-link  # симлинк skills/* в ~/.claude/skills
make pack         # сборка + npm pack --dry-run + npm pack
```

`make check` запускает проверку CSS, `tsc --noEmit`, проверку заданных пар в обеих темах и проверку словарей. `make contrast` берёт значения из CSS через `scripts/tokens.mjs` и сверяет `tokens/tokens.json` без записи. Расхождение останавливает проверку. Для реальных сочетаний в компонентах после `make test-fixtures` запусти `npm run test:behavior -- -g 'Контраст ·'`. Отчёты — `test-results/behavior/*/contrast.txt`. После изменения токенов сначала `make build`: он обновляет JSON и производные, запускает проверки CSS и контраста, выпускает декларации TypeScript.

После `make install` установи Chromium: `npx playwright install chromium --only-shell`. Локально и в `.github/workflows/check.yml` запускай `make -k test-browser test-visual`. Для одной проверки после `make test-fixtures` — `npm run test:header`, `npm run test:tag`, `npm run test:cards` или `npm run test:behavior`. `scripts/browser.mjs` обслуживает страницы через `scripts/serve.mjs` на свободном порту без watch, ждёт шрифты и закрывает сервер. Эталоны `tests/visual.spec.mjs-snapshots/` обновляй только после просмотра `npx playwright show-report test-results/report`. При обновлении Playwright синхронизируй версию и digest образа в `Makefile`. Отдельная цель `make test-consumers` требует сети, Hugo, Bun, Python 3 и `rsvg-convert`. Ревизии в `scripts/test-consumers.sh` сверяй с `MIGRATION.md`; не запускай синхронизацию в рабочих каталогах потребителей.

## Архитектура

Источник общих токенов — `src/styles/tokens.css`. Входы генераторов:

```
src/styles/tokens.css
  ├─ src/styles/themes-scoped.css (tokens.mjs → build.mjs, сохраняет var() и prefers-contrast)
  └─ tokens/tokens.json (tokens.mjs → gen-tokens-json.mjs, раскрывает var())
       ├─ dist/mermaid/*.json (gen-mermaid-theme.mjs)
       ├─ dist/unocss/index.js (gen-unocss-preset.mjs)
       └─ assets/cover.svg (+ знак и шрифты, gen-cover.mjs)
scripts/gen-chroma.mjs → dist/chroma/chroma.css — классы Chroma → var(--syn-*)
scripts/gen-compat.mjs → src/styles/compat.css — алиасы, включая старые имена цветов подвала
src/styles/fonts.css → dist/styles/fonts-hugo.css (build.mjs) — абсолютные пути
```

Общие роли компонентов объявляй в блоке `:root, [data-theme], …, .sheet` в `tokens.css`. Используй прямые ссылки `var(--имя)`: отсутствующие токены и циклы останавливают генерацию. Hugo не подключает `compat.css` и `themes-scoped.css`. Проверка тем, плоской сборки и независимости навигации: `make test-fixtures`, затем `npm run test:behavior -- -g 'Роли ·'`.

`scripts/build.mjs` — единственный оркестратор, порядок шагов в нём существенный: знак → `check-css` → `tokens.json` → производные от токенов → копирование стилей → esbuild (ESM + CJS) → `.d.ts` → mermaid/chroma/unocss/cover/contrast → бандл витрины. `check-css` стоит до генерации именно потому, что `tokens.json` собирается регуляркой и битого синтаксиса не замечает, а браузер по правилу восстановления теряет объявление молча.

Системные строки React, включая сообщения скринридера, хранятся в `src/messages/ru.json` и `src/messages/en.json`. Используй `useLocale()`, явные подписи оставляй приоритетными. `scripts/check-messages.mjs` проверяет полноту словарей в `make check` и `make build`. После `make test-fixtures` проверь SSR, гидратацию и смену языка: `npm run test:behavior -- -g 'Локаль ·'`.

`demo/examples.tsx` — общий список примеров для указателя, фильтра, ссылок на состояния и самой витрины. Добавляй пример вместе с JSX, ролями и ограничениями, не дублируй список в `demo/demo.tsx`. Идентификаторы и ссылки формируй через `id` и `href`: при сравнении у каждой темы свой префикс. `demo/demo.css` подключается и в оболочке, и в окнах фиксированной ширины. В пакет `demo/` не входит.

CSS слоями, порядок `@import` в `src/styles/index.css` обязателен: `tokens → themes-scoped → compat → fonts → base → components-shell → components → code → slides → print-web → print-sheet`. `dist/styles/mishka-ds.css` — плоская склейка тех же слоёв для потребителей, не разворачивающих `@import` (конвертер design-sync, инлайнеры).

React-слой собственных стилей не имеет. Компоненты выводят те же классы, что и Go-шаблоны темы `hugo-mishka` (`.callout--warn`, `.post-card__title`), поэтому `components.css` обслуживает и сайт, и превью. Добавляя компонент, добавляй класс в `components.css` (шапку, подвал и тогглер — в `components-shell.css`), а не инлайновые стили; публичный API экспортируется из `src/index.ts` (значение и тип отдельными `export`/`export type`).

Тема включается тремя способами, и все три должны работать: `data-theme` на `:root` (сайт), `data-theme` на любом узле (превью и витрина, где светлая и тёмная стоят рядом), класс `dark`/`light` на `html` (Slidev). Отсюда генерация `themes-scoped.css`: дублировать три десятка значений руками — гарантированное расхождение. По той же причине генерится `compat.css` — кастомное свойство подставляет `var()` в момент объявления, поэтому алиасы надо переобъявлять на каждой границе темы и на `.sheet`. Ширина резюме `--resume-width` не заменяет `--content-width` статьи. `--paper-*` используются в `print-web.css` и `print-sheet.css`, но не задают палитру визитки.

## Что нельзя править руками

Перезапишется ближайшей сборкой: `src/styles/themes-scoped.css`, `src/styles/compat.css`, `src/components/markGeometry.ts`, `tokens/tokens.json`, `brand/mark.svg`, `brand/logo.svg`, `brand/mascot.svg`, знак внутри `brand/card.html`, `assets/cover.svg`, всё в `dist/`, `demo/demo.js`.

Обложка `assets/cover.svg` собирается `scripts/gen-cover.mjs` из трёх входов: цвета из `tokens/tokens.json`, знак из `brand/mark.svg`, `@font-face` из `src/styles/fonts.css` с вшитыми в data: URI сабсетами IBM Plex Sans. Правится генератор, а не результат. Растр `assets/cover.png` не коммитится: он нужен только для загрузки соцпревью в настройках GitHub, `make cover` делает его через `rsvg-convert`, если тот есть.

Знак редактируется в артворке `brand/mishka-mark-source.svg`, дальше `make mark`. Он одноцветный через инверсию в маску; порядок контуров в `MARK_PATHS` менять нельзя — детали морды рисуются поверх вырубки.

Шрифты пересобираются отдельно (`make fonts`, нужен `pyftsubset` из fonttools с woff2), результат в `fonts/` и `src/styles/fonts.css` коммитится, поэтому обычная сборка их не трогает.

## Правила системы

Полная версия — `.design-sync/conventions.md` (он же `readmeHeader` для design-sync) и `BRAND.md`. Жёсткое:

- Палитра catppuccin: Latte на свету, Macchiato в темноте. Ровно один акцент — Sapphire. Второго акцентного цвета нет; нужен ещё цвет — это либо семантика callout, либо серия графика.
- Для новой вёрстки — CSS через переменные, без хардкод-хексов, произвольных пикселей и новых утилит. `.mt-0`, `.text-center` и другие классы совместимости из `base.css` не удалять без проверки шаблонов.
- Для ссылок — `--accent` (Latte: `--accent-700`, Macchiato: `--accent-300`), при наведении — `--accent-hover`. На смешанном фоне врезок — `--callout-link`. `--accent-400` декоративный, `--accent-600` — только крупный текст.
- IBM Plex Sans и Iosevka: прямые и курсивные 400/700. Для `font-weight` используй `var(--fw-regular)` или `var(--fw-bold)`, не 600. `make css` запускает `scripts/check-css.mjs` и `scripts/gen-fonts.mjs --check` без нарезки. Проверка реально выбранных шрифтов в Chromium: `make test-fixtures`, затем `npm run test:behavior -- -g 'Начертания ·'`.
- Вертикальных акцентных полосок слева нет нигде: `border-left: 3px solid` убран из системы намеренно, не воспроизводить.
- `--fs-display-*` только для слайдов.
- Цвет не единственный носитель смысла: у графика подпись линии, у статуса слово, у callout иконка.
- Проза не набирается моноширинным.

Меняешь цвет, размер, отступ или радиус — правишь `src/styles/tokens.css` и запускаешь `make build`. Правка тех же значений внутри блога, резюме или темы слайдов — возврат к состоянию, из которого ушли.

## Документация

`README.md` — быстрый старт и оглавление. `docs/` — подключение пакета, слои, компоненты, витрина, сборка, проверки и история контрастов. `BRAND.md` — бренд по поверхностям, устройство знака, голос. `MIGRATION.md` — проверенные ревизии, обновление, проверка и откат четырёх проектов. Не считай сборку DS обновлением сайта или доклада. `skills/README.md` — скиллы, живущие в пакете вместе с брендбуком (`mishka-deck`). `.design-sync/NOTES.md` — особенности синхронизации с Claude Design, включая обязательный `PLAYWRIGHT_BROWSERS_PATH`.

`dist/`, `ds-bundle/`, `.ds-sync/`, `uploads/`, `demo/demo.js` и `.design-sync/config.json` в `.gitignore`: на свежем клоне их нет, конвертеру и витрине нужен предварительный `make build`, а конфиг синхронизации делается из `.design-sync/config.example.json` (в нём `projectId`-плейсхолдер).

## Лицензирование

Репозиторий публичный, единой лицензии нет — `LICENSE` делит материалы на четыре режима: код, токены и стили под PolyForm Noncommercial 1.0.0; бренд (`brand/`, `src/components/markGeometry.ts`, `BearMark` в `site.tsx` и `print.tsx`, `BRAND.md`, имена) — все права защищены; документация под CC BY-NC-SA 4.0; шрифты в `fonts/` чужие, SIL OFL 1.1 с текстами рядом. Добавляешь файл, который относится к знаку или брендбуку, — впиши его в раздел 2 `LICENSE`, иначе он по умолчанию уедет под некоммерческую лицензию кода. Новый шрифт — рядом с бинарником кладётся его лицензия.
