# Как обновить четыре проекта и откатить изменения

Срез на **28 декабря 2026 года**. Проверены исходники и локальные сборки, не состояние опубликованных сайтов. Ссылки в первом столбце ведут на сайты, во втором — на проверенные ревизии. Версия пакета `0.1.0` одна и та же у нескольких коммитов: для сравнения нужен SHA.

| Проект | Ревизия и точка подключения | Что доезжает из mishka-ds |
| --- | --- | --- |
| [Блог](https://jtprog.ru/) | [jtprog.ru `175052b`](https://github.com/jtprogru/jtprog.ru/blob/175052b496777ae8bc94107c0c2899459eb49513/.gitmodules) → `themes/mishka` → [hugo-mishka `6ba2b78`](https://github.com/jtprogru/hugo-mishka/blob/6ba2b78342f7f4496c92484b724eb75be5b55493/assets/css/vendor/mishka-ds/VERSION) | Выборочные стили, шрифты, Chroma и Mermaid из DS `45acfe3` |
| [Резюме](https://savinmi.ru/) | [savinmi.ru `409af27`](https://github.com/jtprogru/savinmi.ru/blob/409af27ec61a95c96b6b4e8929083ba7905e4d8d/.gitmodules) → `vendor/mishka-ds` | Полная таблица стилей и шрифты из DS `efd11d5` |
| [Кибернетическая модель](https://jtprogru.github.io/cyber-model-infosys/) | [cyber-model-infosys `03297d6`](https://github.com/jtprogru/cyber-model-infosys/blob/03297d67c94c93017f705514b6111847f6141d30/package-lock.json) → `slidev-theme-bear#v0.3.1` (`9a4c3c5`) | Бренд через тему, не CSS пакета |
| [Личная база знаний](https://jtprogru.github.io/pkbd/) | [pkbd `a9a298c`](https://github.com/jtprogru/pkbd/blob/a9a298c755a8204ccca70a8feac9eb324c613624/package-lock.json) → `slidev-theme-bear#v0.3.1` (`9a4c3c5`) | Бренд через тему, не CSS пакета |

## Переход на роли компонентов

Обновляй проекты независимо. В каждом сначала собери старую ревизию, затем обнови токены и использующие их стили **одним комплектом**. Сравни обе темы и печать. Если шаблон или локальный стиль должен работать с двумя версиями DS, оставь запасное значение, например `color: var(--nav-current-fg, var(--accent))`.

1. **Hugo.** `sync-ds.sh` не берёт `compat.css`, поэтому старые `--badge-*-fg/bg` остались в `tokens.css` и JSON. Читать их можно как раньше. Если проект сам задавал эти переменные для компонентов DS, перенеси переопределения с `--badge-pinned-*` на `--card-pinned-*`, остальные — на `--status-<тип>-*`. Для Telegram добавь `telegram-cta--branded` рядом с `telegram-cta` только если нужен цвет сервиса: без модификатора иконка теперь Sapphire. У React аналог — `variant="telegram"`.
2. **Astro.** После обновления подмодуля можно по очереди заменить локальную ширину на `var(--resume-width, 880px)`, цвет активного пункта на `--nav-current-fg`, затем перейти с `--footer-fg/bg` на `--resume-footer-fg/bg`. Проверь контакты в основной колонке при скрытом подвале.
3. **Slidev и Mermaid.** Обновление стилей блога не меняет закреплённые версии `bear`. Подключай пресет UnoCSS отдельно от обновления бренда. Для схем обновляй оба JSON вместе; если изменились цвета самой схемы, заново отрисуй сохранённые SVG. Смена одной роли навигации этого не требует.

Убирай запасные значения, когда откат на прежний пакет больше не нужен. [Карта ролей и форматов](docs/styles.md#роли-компонентов).

## Начертания шрифтов

Обнови `tokens.css`, стили, `fonts.css` и файлы шрифтов вместе. В Hugo используй `sync-ds.sh`: он копирует и Chroma с `--fw-bold`, и `fonts-hugo.css` с абсолютными путями. Для проверки жирного курсива добавь в тестовую статью `<strong><em><code>Мишка Bear</code></em></strong>` и проверь загрузку `iosevka-700i-{latin,cyrillic}.woff2`.

В `savinmi.ru` на ревизии `409af27` собственный `src/styles/global.css` задаёт `600` для `th` и `dt`. Обновление подмодуля этот CSS не меняет. В самом резюме замени оба значения на `var(--fw-bold, 700)` и сравни таблицы, списки и переносы навигации. У темы Slidev свои гарнитуры и файлы.

## Перед проверкой

Для автоматической проверки текущих изменений из корня DS запусти [`make test-consumers`](docs/testing.md#проверка-потребителей). Ревизии в `scripts/test-consumers.sh` и ссылки на исходники здесь обновляй вместе. Команды ниже дополнительно проверяют исходную сборку и откат.

Работай в чистых тестовых клонах. В каждом проекте сначала выбери ревизию из таблицы (`git switch --detach <SHA>`), затем выполни команды его раздела из корня проекта. Для подмодулей сверяй `git ls-tree HEAD <путь>` с `git -C <путь> rev-parse HEAD`: `.gitmodules` задаёт адрес, а не ревизию. Для докладов сверяй тег в `package.json` с полем `resolved` в `package-lock.json`.

Ниже — проверенный пример обновления до [DS `c713702`](https://github.com/jtprogru/mishka-ds/commit/c713702a7d275363b837fb955d8ce5f4ac971c64) для блога и резюме и до `bear v0.3.2` для докладов. Это **не** версии из продакшена. Для следующего обновления подставь новый SHA или тег. Команды отката до коммита рассчитаны на одноразовый клон без собственных правок. После уже принятого обновления верни предыдущую ревизию проекта в свежем клоне и повтори базовую сборку; для постоянного отката верни прежние указатели и связанные файлы отдельным коммитом.

## Блог: jtprog.ru → hugo-mishka

[Скрипт темы](https://github.com/jtprogru/hugo-mishka/blob/6ba2b78342f7f4496c92484b724eb75be5b55493/scripts/sync-ds.sh) заменяет каталог `assets/css/vendor/mishka-ds/` и каталоги двух гарнитур. [Шаблон head.html](https://github.com/jtprogru/hugo-mishka/blob/6ba2b78342f7f4496c92484b724eb75be5b55493/layouts/_partials/head.html) подключает слои так:

- В HTML: `tokens.css` → `fonts.css` (из `dist/styles/fonts-hugo.css`, пути `/fonts/…`) → `base.css` → `components-shell.css`. Файлы IBM Plex Sans, Iosevka и лицензии — в `static/fonts/`.
- Во внешнем CSS: `components.css`, `chroma.css`, `print-web.css` и модули темы. Разметку кода строит Hugo, классы Chroma ссылаются на `--syn-*`. Шаблоны и поведение оглавления, поиска и архива остаются в Hugo.

Для переходов между статьями оставь `layouts/_partials/post_nav_links.html`: он выбирает соседей по секции. Обновлённый `.post-nav` складывает ссылки в одну колонку на узком экране без правок шаблона. Для серии укажи порядок частей отдельно от даты. В `layouts/list.html` сохрани адреса пагинатора. Тема сейчас выводит `2 / 3` без `aria-current` и скрывает пагинацию единственной страницы. Для варианта DS добавь на `.pagination__pos` `aria-current="page"` и подпись «Страница 2 из 3», для одной страницы оставь только позицию. Поиск `/search/?q=…` использует `assets/js/search.js` и `/index.json`; пагинация выдачи в витрине — пример, не изменение Fuse.js или индекса Hugo.

Оглавление статьи уже строят `layouts/single.html` и `layouts/_partials/toc.html`. Не добавляй к нему второй `TableOfContents`. У закреплённой ревизии остаются `.TableOfContents`, `tocOpen`, `disableToc`, `toc`, `ShowToc`, `disableAnchoredHeadings` и исходные адреса. `assets/css/modules/09-toc.css` загружается после пакета, `assets/js/toc-active.js` подсвечивает `.is-active` у ссылок на `h2`–`h4`. Стили DS понимают и этот класс, и `aria-current="location"`. Сам скрипт Hugo атрибут не ставит: при обновлении темы добавь его в тот же `setActive`, снимай с предыдущей ссылки. Не подключай наблюдение React поверх скрипта.

Для боковой колонки в самой теме потребуется отдельное изменение шаблона: оберни только `aside.toc` и `.post__content` в `.post-layout`, убери дублирующее оформление `09-toc.css` и оставь один обработчик. При сопоставлении с `TocItem` бери `id` заголовка из разметки (декодируй фрагмент `href` один раз), `label` из текста ссылки, `level` из уровня заголовка. Не пересчитывай адрес из подписи. Проверка потребителя собирает одну статью с `tocOpen: true` и сверяет обе ссылки, в том числе кириллическую.

Карточки в `post_card.html` и `latest_posts.html` не требуют смены разметки. В обоих шаблонах рядом со звездой CSS показывает перевод из `title` метки. Если перенесёте подпись в текст метки, уберите `title`, чтобы она не повторялась. В сетке «Свежие посты» длинные заголовки теперь видны целиком. Новые форматы React не переключают шаблоны Hugo автоматически.
- `assets/mermaid/mermaid-config.json` и `mermaid-config.dark.json` в теме — настройки схем. Не путай их с готовыми SVG и PNG в `assets/mermaid/` блога.

Тема не копирует `compat.css`, `themes-scoped.css`, `code.css`, `slides.css`, `print-sheet.css`, React или `brand/`.

**Сборка и обновление.** Нужны Hugo (проверено на 0.170.0), `rsvg-convert`, Python 3 и собранная DS. Здесь `../mishka-ds` — отдельный чистый клон рядом с `jtprog.ru`.

```bash
git submodule update --init -- themes/mishka
theme=themes/mishka
vendor=$theme/assets/css/vendor/mishka-ds
head -1 "$vendor/VERSION"
bash scripts/cover-rasterize.sh
hugo --config hugo.yaml --destination public-before --minify

ds=$(cd ../mishka-ds && pwd)
(cd "$ds" && git switch --detach c713702 && make install && make build)
"$theme/scripts/sync-ds.sh" "$ds"
head -1 "$vendor/VERSION"
cmp "$ds/dist/chroma/chroma.css" "$vendor/chroma.css"
cmp "$ds/dist/styles/fonts-hugo.css" "$vendor/fonts.css"
python3 scripts/mermaid-prerender.py --check
hugo --config hugo.yaml --destination public-after --minify
```

В `render-codeblock.html` можно оставить язык и кнопку прямыми потомками `.codeblock`: сетка ставит их над `.highlight`. В React они внутри `.codeblock__toolbar`. Для своих стилей используй `.codeblock .codeblock__copy`, а не селектор прямого потомка. `kind`, `filename`, переключатель переноса и сообщения об отказе Clipboard API относятся к React. В Hugo подписи задаёт шаблон, язык — тип блока. Обновляй `tokens.css`, `components.css`, `print-web.css` и `chroma.css` вместе: `.hl` использует `--code-highlight-bg` и знак ◆.

В `render-codeblock.html` тема передаёт опции в `transform.HighlightCodeBlock` с `noClasses: false`. Для `highlightLines={[[2, 3]]}` аналог в ограде Hugo — `go {hl_lines="2-3"}`. `linenos=inline` выводит номера в `.ln`, текст в `.cl`. Режим таблицы создаёт отдельную колонку номеров. Не передавай весь `$result.Wrapped` как `highlight` в React.

**До включения номеров в блоге** исправь копирование в теме. В закреплённой ревизии `assets/js/code-copy.js` читает `innerText` первого `pre code`: в режиме `inline` туда попадают номера и лишние переводы строк, а в таблице первым может быть столбец номеров. Для точного копирования передавай скрипту исходный `.Inner` из шаблона, не текст отрисованного блока. Проверь отступы, пустые строки и последний перевод строки. По умолчанию в блоге `lineNos: false`; пример с номерами есть только в тестовой статье DS.

Проверь SHA в `VERSION`, шесть ссылок меню, архив, поиск и статью с оглавлением, кодом, врезками и схемой в обеих темах. `--check` проверяет наличие пререндеров, а не свежесть палитры. Если изменились конфиги, перед сборкой выполни `python3 scripts/mermaid-prerender.py --force` (нужен Mermaid CLI через `npx`), просмотри и сохрани новые пререндеры вместе с обновлением блога.

Чтобы передать изменения, сначала зафиксируй результат синхронизации в **теме**, затем обнови указатель `themes/mishka` в **блоге**. Один `git add themes/mishka` не переносит незакоммиченные правки темы.

**Откат пробной синхронизации** без смены коммита темы:

```bash
git -C "$theme" restore --source=HEAD -- assets/css/vendor/mishka-ds static/fonts assets/mermaid
git -C "$theme" status --short
head -1 "$vendor/VERSION"
hugo --config hugo.yaml --destination public-rollback --minify
```

В `VERSION` снова `45acfe3`. Если синхронизация добавила новые файлы или ты перерисовал схемы, для чистого сравнения используй свежий клон блога с исходным подмодулем и пререндерами: `git restore` не убирает неотслеживаемые файлы.

## Резюме: savinmi.ru → Astro

[Makefile](https://github.com/jtprogru/savinmi.ru/blob/409af27ec61a95c96b6b4e8929083ba7905e4d8d/Makefile) собирает DS через npm, сайт — через Bun. [Алиас Astro](https://github.com/jtprogru/savinmi.ru/blob/409af27ec61a95c96b6b4e8929083ba7905e4d8d/astro.config.mjs) разрешает `@jtprogru/mishka-ds/styles.css` в `vendor/mishka-ds/dist/styles/index.css`. Установка DS из npm не нужна. [Page.astro](https://github.com/jtprogru/savinmi.ru/blob/409af27ec61a95c96b6b4e8929083ba7905e4d8d/src/layouts/Page.astro) импортирует этот файл **до** [global.css](https://github.com/jtprogru/savinmi.ru/blob/409af27ec61a95c96b6b4e8929083ba7905e4d8d/src/styles/global.css). В этой ревизии шапка, `main` и подвал используют локальный `--page-width: 880px`.

При переходе на DS с `--resume-width` можно оставить локальное имя: `:root { --page-width: var(--resume-width, 880px); }`. Запасное значение нужно для отката на старый подмодуль. `--content-width` остаётся 720 px для статей. Для инверсного подвала новые имена — `--resume-footer-bg` и `--resume-footer-fg`, прежние `--footer-bg` и `--footer-fg` работают через `compat.css`. Не удаляй этот слой: `global.css` также читает `--rule`, `--link` и `--primary`.

`Header.astro` сам задаёт `aria-current="page"` одной из семи ссылок. Оставь профиль `.hero`, навигацию `.site-nav`, раздел «Связаться» в `main` и `.site-footer` в Astro. Подключать React и оборачивать веб-страницу в `Sheet` не нужно.

```bash
d=vendor/mishka-ds
git submodule update --init -- "$d"
bun install --frozen-lockfile
make ds && bun run build

# Обновление: меняется только указатель подмодуля.
git -C "$d" fetch origin
git -C "$d" switch --detach c713702
make ds && bun run build
test -s "$d/dist/styles/index.css"
git add "$d"
git diff --cached --submodule=short

# Откат пробного обновления до коммита.
git restore --staged -- "$d"
git submodule update --init -- "$d"
git -C "$d" rev-parse --short HEAD
make ds && bun run build
```

После отката ожидается `efd11d5`. Для полной сборки `make build` сам вызывает `make ds`. На `/` и `/experience/` проверь обе темы при 320, 880 и 1440 px: нет горизонтальной прокрутки страницы, полоса не шире 880 px, на странице опыта отмечен «Опыт». В предпросмотре печати местный `@media print` скрывает шапку и подвал, но на главной остаётся контакт с адресом Telegram.

## slidev-theme-bear (презентации)

[Тема v0.3.1](https://github.com/jtprogru/slidev-theme-bear/blob/9a4c3c5f7e14d45c8e0eaa21fc34c2dd94afef93/package.json) использует DS как `devDependency` ([lock темы](https://github.com/jtprogru/slidev-theme-bear/blob/9a4c3c5f7e14d45c8e0eaa21fc34c2dd94afef93/package-lock.json) → `efd11d5`). В клоне темы `npm ci` запускает `prepare` → [sync-brand.mjs](https://github.com/jtprogru/slidev-theme-bear/blob/9a4c3c5f7e14d45c8e0eaa21fc34c2dd94afef93/scripts/sync-brand.mjs): знак, логотип, маскот и два фавикона попадают в `public/brand/`, встроенные SVG — в `components/brandAssets.ts`. Для пробы с другой собранной DS: `MISHKA_DS=../mishka-ds npm run brand:sync` из каталога темы. Для возврата к зафиксированному источнику снова выполни `npm ci` без `MISHKA_DS`.

[Стили темы](https://github.com/jtprogru/slidev-theme-bear/blob/9a4c3c5f7e14d45c8e0eaa21fc34c2dd94afef93/styles/index.ts) импортируют собственные `vars.css`, `layout.css`, `code.css`, PT Sans и JetBrains Mono. [Конфигурация UnoCSS](https://github.com/jtprogru/slidev-theme-bear/blob/9a4c3c5f7e14d45c8e0eaa21fc34c2dd94afef93/uno.config.ts) тоже своя. `npm run contrast` в теме и `make contrast` в DS проверяют разные палитры. Изменение `main` в DS или теме не обновляет опубликованные доклады.

**Контрольные кадры раскадровки.** В локальных сборках закреплённых выше `cyber-model-infosys` и `pkbd` с bear `v0.3.1` (`9a4c3c5`) `#slide-content` до масштабирования имеет ширину 980 px и высоту 552 px: Slidev округляет `980 × 9 / 16` вверх. `make test-consumers` сверяет эти размеры с токенами DS. При смене темы или версии Slidev перепроверь:

- `cyber-model-infosys`, обложка: заголовок в три строки, маскот шириной 170 px справа и «Москва, 2026» внизу слева. В докладе заголовок набран PT Sans 44 px. В контрольном примере DS тот же текст занимает четыре строки уже на полном холсте: IBM Plex Sans 60 px и отдельная колонка маскота. Это различие вёрстки исходников, а не эффект уменьшения.
- `pkbd`, разделы 4, 13, 19, 25 и финал 29: короткие заголовки в одну строку, длинные в две, маскот внизу справа. Финал «Вопросики?» использует `questions`, а не `SlideOutro`. DS проверяет сохранение композиции каждого своего исходника, не совпадение разных layout пиксель в пиксель.

**Выполни отдельно в каждом докладе.** Для смены бренда сначала подготовь новую версию темы, затем обнови тег и lock в каждом проекте. Соседний клон темы Slidev автоматически не подхватит.

```bash
# Для статической сборки без экспорта можно пропустить загрузку браузера.
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
npm ci
npm run build
npm install 'github:jtprogru/slidev-theme-bear#v0.3.2'
git diff -- package.json package-lock.json
node -p "require('./package-lock.json').packages['node_modules/slidev-theme-bear'].resolved"
npm run build

# Откат пробного обновления до коммита.
git restore --source=HEAD -- package.json package-lock.json
npm ci
node -p "require('./node_modules/slidev-theme-bear/package.json').version"
npm run build
```

После отката ожидаются `0.3.1` и SHA `9a4c3c5` в lock. В `cyber-model-infosys` сравни переносы обложки, маскота и подписи схем; в `pkbd` — разделы и финал. Для экспорта нужен браузер: не пропускай его установку. Сборка `dist/` сама по себе не проверяет экспорт и ничего не публикует.
