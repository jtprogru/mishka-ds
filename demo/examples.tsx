import type { ReactNode } from 'react';
import { compositions, EngineeringSlides } from './engineering';
import { Resume } from './resume';
import { LongArticle } from './article';
import { Materials } from './materials';
import {
  Badge, BusinessCard, Callout, CodeBlock, Collapse, CompactCard, CtaCard, Deck, Grid, HeadingAnchor, Icon,
  Kbd, LocaleProvider, PostCard, ProjectCard, Prose, Quote, SiteHeader, SlideBullets, SlideCover, SlideFact,
  SlideOutro, SlideQuote, SlideSection, SlideStatement, SlideTwoCols, Tag, ThinPlace,
  type SiteHeaderProps,
} from '../src/index';

export const groups = ['Основы', 'Компоненты', 'Сценарии', 'Поверхности'] as const;

interface Example {
  group: typeof groups[number];
  key: string;
  title: string;
  name: string;
  nav?: string;
  states: Record<string, string>;
  roles: string;
  jsx: string;
  note: string;
  render: (context: { id: (key: string) => string; href: (key: string) => string; header: SiteHeaderProps; anchor: string }) => ReactNode;
}

const sample = `apiVersion: v1
kind: Pod
metadata:
  name: mishka
  annotations:
    description: |
      Обработчик очереди заказов.
      Пишет в журнал номер задания и результат обработки.

spec:
  containers:
    - name: app
      image: ghcr.io/jtprogru/mishka:0.1.0
`;
const log = Array.from({ length: 100 }, (_, i) => `job=${i + 1} queue=orders result=ok`).join('\n') + '\n';

const post = { title: 'Burn-rate — что тут не так', date: '2026-03-14 · 9 минут' };
const designPost = {
  title: 'Как я собрал одну дизайн-систему для блога, резюме и инженерных докладов',
  date: '28 декабря 2026', readingTime: '7 минут',
  excerpt: 'Цвета и шрифты жили в четырёх репозиториях. Стоило поправить один оттенок в блоге, как он начинал расходиться с презентациями. Показываю, как теперь проверяю одну правку в двух темах, на узком экране и на слайдах.',
};
const burnRate = `budget = 0.001  # SLO 99.9%
errors = 0.0144
rate = errors / budget
print(f"{rate:.1f}×")`;
const mascot = <img src="../brand/mascot.svg" alt="" width={170} />;

export const examples: Example[] = [
  {
    group: 'Компоненты', key: 'header', title: 'Мобильная навигация', name: 'SiteHeader',
    states: { 'header-auto': 'auto · RU / EN', 'header-inline': 'inline', 'header-menu': 'menu' },
    roles: '--header-height, --nav-current-fg, --nav-current-hover-bg, --focus-ring',
    jsx: '<SiteHeader mobileNav="auto" nav={[{ label: "Код", href: "#code" }]} />',
    note: 'В auto шапка измеряет подписи и доступную ширину. Пройдите по ссылкам клавишей Tab, откройте меню через Enter и закройте через Escape.',
    render: ({ id, href, header }) => <>
      <div className="header-examples">
        <h3 id={id('header-inline')}>Открытые разделы · inline</h3>
        <SiteHeader {...header} mobileNav="inline" />
        <h3 id={id('header-menu')}>Меню · menu</h3>
        <SiteHeader {...header} mobileNav="menu" />
      </div>
      <div className="header-bilingual">
        <h3 id={id('header-auto')}>Длинные подписи · auto</h3>
        <SiteHeader {...header} mobileNav="auto" nav={[
          { label: 'Эксплуатация высоконагруженных систем', href: href('posts') },
          { label: <span lang="en">Reliability engineering handbook</span>, href: href('code') },
        ]} />
      </div>
    </>,
  },
  {
    group: 'Компоненты', key: 'callouts', title: 'Врезки', name: 'Callout', nav: 'Врезки',
    states: {
      'callout-note': 'note · компактная', 'callout-tip': 'tip', 'callout-important': 'important',
      'callout-warn': 'warn · в Prose', 'callout-danger': 'danger · с Collapse',
    },
    roles: '--fg, --code-inline-bg, --callout-link, --callout-tint, --c-note, --c-tip, --c-important, --c-warn, --c-danger',
    jsx: '<Callout type="danger" title="Удаление данных">Сначала проверьте копию.<Collapse summary="Как проверить">…</Collapse></Callout>',
    note: 'Короткой заметке хватит строки. У предупреждения оставьте риск и обязательное действие на виду, а подробности уберите под раскрытие.',
    render: ({ id, href }) => <>
      <Callout id={id('callout-note')} className="callout--compact">
        В <a href={href('code-block')}>манифесте</a> имя пода — <code>mishka</code>.
      </Callout>
      <Callout id={id('callout-tip')} type="tip" title="Совет">
        Сверьте текущий контекст: <code>kubectl config current-context</code>.
      </Callout>
      <Callout id={id('callout-important')} type="important" title="Важно">
        Укажите пространство имён явно. В <a href={href('code-block')}>примере YAML</a> нет поля <code>metadata.namespace</code>.
      </Callout>
      <Prose>
        <Callout id={id('callout-warn')} type="warn" title="Перед обновлением">
          <p>Проверьте, что изменится в кластере.</p>
          <p>Сравните <a href={href('code-block')}>манифест</a> с текущей версией: <code>kubectl diff -n prod -f deploy/Production/mishka.yaml</code>.</p>
        </Callout>
      </Prose>
      <Callout id={id('callout-danger')} type="danger" title="Риск потери данных">
        <p>При политике <code>Delete</code> удаление PVC может уничтожить данные. Сначала проверьте резервную копию.</p>
        <Collapse summary="Как проверить копию">
          <p>Восстановите данные на отдельном томе. Сверьте контрольные суммы с исходными.</p>
        </Collapse>
      </Callout>
    </>,
  },
  {
    group: 'Компоненты', key: 'code', title: 'Код и клавиши', name: 'CodeBlock · Kbd · Collapse', nav: 'Код',
    states: { 'code-block': 'YAML с именем файла', 'code-command': 'Команда', 'code-collapse': 'Вывод без подсветки' },
    roles: '--code-bg, --code-fg, --code-highlight-bg, --code-toolbar-bg, --code-toolbar-fg, --syn-*',
    jsx: '<CodeBlock kind="file" lang="yaml" filename="deploy/Production/mishka.yaml" code={sample} wrap lineNumbers highlightLines={[[6, 8], 12]} />',
    note: 'Включите или выключите перенос клавишей «Пробел». Номера относятся к исходным строкам, в буфер попадает только код. Для копирования нужны HTTPS или localhost.',
    render: ({ id }) => <>
      <p>В манифесте проверьте описание обработчика (строки 6–8) и имя контейнера (строка 12).</p>
      <CodeBlock id={id('code-block')} kind="file" lang="yaml" filename="deploy/Production/mishka.yaml"
        code={sample} wrap lineNumbers highlightLines={[[6, 8], 12]} />
      <p>Запросите последние 100 строк журнала контейнера <code>app</code> у работающего пода.</p>
      <CodeBlock id={id('code-command')} kind="command" lang="bash" wrap={false}
        code="kubectl logs -n prod pod/mishka -c app --tail=100" />
      <p>В этом примере все задания завершились с <code>result=ok</code>. Нажмите <Kbd keys="Enter" />, чтобы раскрыть журнал.</p>
      <Collapse id={id('code-collapse')} summary="Журнал обработчика · 100 строк">
        <CodeBlock kind="output" code={log} lineNumbers highlightLines={[100]} wrap highlight={() => null} />
      </Collapse>
    </>,
  },
  {
    group: 'Компоненты', key: 'quotes', title: 'Цитаты', name: 'Quote · ThinPlace', nav: 'Цитаты',
    states: { quote: 'В статье', 'thin-place': 'Отдельная цитата' }, roles: '--fg, --fg-muted',
    jsx: '<Quote cite="из постмортема"><p>Сначала восстановите сервис.</p></Quote>',
    note: 'Quote находится в потоке Prose, ThinPlace ставится отдельно от статьи.',
    render: ({ id }) => <>
      <Prose><Quote id={id('quote')} cite="из постмортема"><p>Митигируй раньше, чем чинишь. Root cause подождёт, пользователи — нет.</p></Quote></Prose>
      <ThinPlace id={id('thin-place')} author="«Трон», 1982"><p>Я сражаюсь за пользователей.</p></ThinPlace>
    </>,
  },
  {
    group: 'Компоненты', key: 'tags', title: 'Пилюли', name: 'Tag · Badge',
    states: { 'tag-default': 'default', sre: 'category', processes: 'cloud · 0', pinned: 'pinned' },
    roles: '--tag-category-fg, --tag-category-bg, --tag-bg', jsx: '<Tag variant="cloud" count={0} href="#posts">Процессы</Tag>',
    note: 'Счётчик 0 остаётся видимым. Цвет категории обозначает маркер, а не текст ссылки.',
    render: ({ id, href }) => <p className="demo-tags">
      <Tag id={id('tag-default')} href={href('posts')}>sre</Tag>
      <Tag href={href('code-block')}>kubernetes</Tag>
      <Tag id={id('sre')} variant="category" href={href('burn-rate')} color="var(--chart-1)">SRE</Tag>
      <Tag id={id('devops')} variant="category" href={href('maturity')} color="var(--chart-2)">DevOps</Tag>
      <Tag id={id('on-call')} variant="category" href={href('burn-rate')}>Дежурства</Tag>
      <Tag id={id('processes')} variant="cloud" href={href('posts')} color="var(--chart-1)" count={0}>Процессы</Tag>
      <Tag variant="cloud" href={href('palette')} count={14}>observability</Tag>
      <Badge id={id('pinned')} variant="pinned" />
    </p>,
  },
  {
    group: 'Сценарии', key: 'posts', title: 'Карточки постов', name: 'PostCard', nav: 'Записи',
    states: { 'burn-rate': 'Закреплённая', maturity: 'Обычная' }, roles: '--bg-elev, --fg-muted, --accent, --gap-md',
    jsx: '<div className="post-list"><PostCard pinned title="Burn-rate" href="#article" /><PostCard title="Зрелость DIS" href="#dis" /></div>',
    note: 'Отступ между карточками задаёт список post-list. Первая карточка ведёт к статье с кодом, категории — к пилюлям.',
    render: ({ id, href }) => <div className="post-list">
      <PostCard id={id('burn-rate')} tabIndex={-1} pinned {...post} href={href('article')}
        excerpt="Алерт показывает 14,4×. С чем мы сравниваем долю ошибок и можно ли по одному числу понять, когда закончится бюджет?"
        categories={[
          { label: 'SRE', href: href('sre'), color: 'var(--chart-1)' },
          { label: 'Дежурства', href: href('on-call') },
        ]} />
      <PostCard id={id('maturity')} title="Зрелость DIS без религии" href={href('dis')}
        date="2026-02-02 · 12 минут"
        excerpt="Модель зрелости полезна ровно до того момента, когда её начинают защищать вместо того, чтобы применять."
        categories={[{ label: 'DevOps', href: href('devops'), color: 'var(--chart-2)' }]} />
    </div>,
  },
  {
    group: 'Сценарии', key: 'article', title: 'Статья и код', name: 'Prose · CodeBlock',
    states: { 'burn-rate-code': 'Расчёт burn-rate · Python' }, roles: '--content-width, --fg, --accent, --code-bg, --code-fg',
    jsx: '<article><Prose><p>Бюджет ошибок</p></Prose><CodeBlock lang="python" code={example} /></article>',
    note: 'Нажми Tab: у заголовка появится ссылка на раздел. На сенсорном экране она видна сразу. После кода можно вернуться к карточке.',
    render: ({ id, href }) => <article className="demo-article">
      <header className="post__header">
        <h3 className="post__title">{post.title}</h3>
        <p className="post__meta">{post.date}</p>
      </header>
      <Prose>
        <h4 id={id('calculation')} tabIndex={-1}>Расчёт burn-rate<HeadingAnchor targetId={id('calculation')} label="Расчёт burn-rate" /></h4>
        <p>При SLO 99,9 % на ошибки остаётся 0,1 % запросов. За последний час доля ошибок составила 1,44 %. Делим её на допустимую и получаем 14,4×.</p>
        <p>Это отношение двух долей. Чтобы оценить, на сколько часов хватит бюджета, нужно знать его остаток и сколько запросов придёт за час.</p>
        <p><a href={href('burn-rate-code')}>Посмотреть расчёт на Python</a></p>
      </Prose>
      <CodeBlock id={id('burn-rate-code')} tabIndex={-1} lang="python" code={burnRate} />
      <p><a href={href('fact')}>К слайду с результатом</a> · <a href={href('burn-rate')}>Назад к карточке</a></p>
    </article>,
  },
  {
    group: 'Сценарии', key: 'long-read', title: 'Длинная статья', name: 'TableOfContents · HeadingAnchor',
    states: { dis: 'Начало статьи', timeout: 'Длинный заголовок', 'итог': 'Последний раздел' },
    roles: '--content-width, --header-height, --nav-current-fg, --accent',
    jsx: '<div className="post-layout"><TableOfContents items={items} contentId="body" progress /><Prose id="body" className="post__content">…</Prose></div>',
    note: 'Открой одну тему на широком экране, чтобы увидеть оглавление рядом с текстом. В узкой колонке раскрой «Содержание» под заголовком. Адрес каждого раздела задаёт автор.',
    render: ({ id }) => <LongArticle id={id} />,
  },
  {
    group: 'Сценарии', key: 'materials', title: 'Навигация по материалам',
    name: 'ArticleNavigation · SeriesNavigation · Pagination · SearchTrigger',
    states: { 'material-archive': 'Архив', results: 'Выдача', cycle: 'Весь цикл', reader: 'Чтение серии' },
    roles: '--content-width, --accent, --fg-muted, --focus-ring',
    jsx: '<SeriesNavigation title="Оповещения" href="#cycle" parts={series} current={1} /> <ArticleNavigation prev={older} next={newer} />',
    note: 'Введи «уведомления» и открой вторую страницу выдачи. У первой части сосед по дате и продолжение серии разные. Поиск здесь проверяет только три заголовка.',
    render: ({ id }) => <Materials id={id} />,
  },
  {
    group: 'Компоненты', key: 'projects', title: 'Проекты', name: 'ProjectCard', nav: 'Проекты',
    states: { featured: 'featured', active: 'active', maintenance: 'maintenance', archived: 'archived' },
    roles: '--accent, --fg-muted, --bg-elev, --status-active-*, --status-featured-*, --status-maintenance-*, --status-archived-*', jsx: '<ProjectCard name="srekit" href="https://github.com/jtprogru/srekit" external lang="Go" featured status="active" />',
    note: 'Здесь переходы локальные. Для другого сайта укажи external: рядом с именем появится ↗. Рекомендация не меняет статус.',
    render: ({ id, href }) => <Grid>
      <ProjectCard id={id('featured')} name="srekit" href={href('posts')} lang="Go" featured status="active" description="Генерирует шаблоны постмортемов, инструкций для дежурных и SLO." />
      <ProjectCard id={id('active')} name="hostsctl" href={href('code')} lang="Rust" status="active" description="Управление /etc/hosts из терминала." />
      <ProjectCard id={id('maintenance')} name="incident-notification-gateway" href={href('callout-warn')} lang="TypeScript" featured status="maintenance" statusLabel="Только исправления ошибок" description="Отправляет уведомления дежурному." />
      <ProjectCard id={id('archived')} name="legacy-handbook" href={href('quotes')} status="archived" description="Инструкции для старой версии сервиса." />
    </Grid>,
  },
  {
    group: 'Сценарии', key: 'locales', title: 'Два языка', name: 'LocaleProvider',
    states: { 'locale-ru': 'Русский', 'locale-en': 'English · en-GB' }, roles: '--status-featured-*, --status-maintenance-*, --code-toolbar-*',
    jsx: '<LocaleProvider locale="en-GB"><ProjectCard name="srekit" href="#projects" featured status="maintenance" /></LocaleProvider>',
    note: 'Один проект, две локали. Словарь меняет подписи и сообщения копирования, но не название, стек и команду.',
    render: ({ id, href }) => <Grid>
      {['ru', 'en-GB'].map(locale => <LocaleProvider key={locale} locale={locale} id={id(locale === 'ru' ? 'locale-ru' : 'locale-en')}>
        <h3>{locale === 'ru' ? 'Русский' : 'English'}</h3>
        <ProjectCard name="srekit" href={href('projects')} lang="Go" featured status="maintenance" />
        <CodeBlock lang="bash" code="srekit --help" />
        <Tag variant="cloud" href={href('posts')} count={21}>SRE</Tag>
      </LocaleProvider>)}
    </Grid>,
  },
  {
    group: 'Сценарии', key: 'recent', title: 'Свежее', name: 'CompactCard · Grid',
    states: { 'recent-ru': 'RU', 'recent-en': 'EN' }, roles: '--bg-elev, --gap-md',
    jsx: '<CompactCard title="Error budget" href="#posts" />',
    note: 'Grid с variant="two" переключается на две колонки от 768 px ширины окна, а не контейнера.',
    render: ({ id, href }) => <Grid variant="two">
      <CompactCard id={id('recent-ru')} title={post.title} href={href('article')} meta={post.date} />
      <CompactCard id={id('recent-en')} lang="en" title="IndexNow in one evening" href={href('maturity')} meta="2025-12-11" />
    </Grid>,
  },
  {
    group: 'Компоненты', key: 'post-formats', title: 'Форматы публикации', name: 'PostCard · CompactCard',
    states: { 'post-featured': 'Рекомендация · featured', 'post-standard': 'Лента · standard', 'post-compact': 'Архив · compact' },
    roles: '--content-width, --fg-subtle, --card-pinned-fg, --card-pinned-bg, --card-pinned-border',
    jsx: '<PostCard {...post} variant="standard" headingAs="h3" pinned excerptLines={2} />',
    note: 'Один материал в трёх форматах. Рекомендация не закреплена. В ленте анонс ограничен двумя строками, в архиве заголовок виден целиком.',
    render: ({ id, href }) => <div className="post-list demo-formats">
      <PostCard {...designPost} id={id('post-featured')} variant="featured" headingAs="h3" href={href('talks')}
        cover={{ src: '../assets/cover.svg', alt: '' }} />
      <PostCard {...designPost} id={id('post-standard')} pinned headingAs="h3" href={href('talks')} excerptLines={2}
        categories={[{ label: 'Презентации', href: href('slides') }, { label: 'Печать', href: href('resume-print') }]} />
      <PostCard {...designPost} id={id('post-compact')} variant="compact" headingAs="h3" href={href('talks')} />
    </div>,
  },
  {
    group: 'Сценарии', key: 'resume', title: 'Резюме', name: 'PageHeader · SectionTitle · Prose · Sheet',
    states: { profile: 'Профиль', experience: 'Опыт работы', 'resume-contacts': 'Контакты', 'resume-print': 'Печать · A4' },
    roles: '--resume-width, --resume-footer-bg, --resume-footer-fg, --paper-fg, --paper-bg, --print-margin',
    jsx: '<Sheet><PageHeader title="Анна Орлова" /><SectionTitle>Опыт работы</SectionTitle></Sheet>',
    note: 'Учебные данные. Семь разделов на одной странице, у Astro — на отдельных. Контакты остаются на бумаге, меню и подвал — только на экране. Лист A4 прокручивается отдельно.',
    render: ({ id, href, anchor }) => <Resume id={id} href={href} anchor={anchor} />,
  },
  {
    group: 'Основы', key: 'palette', title: 'Палитра графиков', name: 'Chart',
    states: { 'chart-series': 'Восемь серий' }, roles: '--chart-1 … --chart-8', jsx: '<span style={{ background: "var(--chart-1)" }} />',
    note: 'Порядок подобран для различимости соседних серий. Подписывайте каждую линию: одного цвета недостаточно.',
    render: ({ id, href }) => <>
      <div id={id('chart-series')} className="demo-palette">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <span key={i}>
          <i style={{ background: `var(--chart-${i})` }} />Серия {i}
        </span>)}
      </div>
      <p><a href={href('latency-chart')}>График с подписями: p95 и цель</a></p>
    </>,
  },
  {
    group: 'Основы', key: 'display', title: 'Шкала для слайдов', name: 'Display',
    states: { 'display-sm': 'Заголовок', 'display-lg': 'Число' }, roles: '--fs-display-sm, --fs-display-lg',
    jsx: '<SlideFact value="14.4×" caption="Скорость сгорания" />',
    note: 'Эти ступени существуют только для проекции. В вёрстке страницы их не применять.',
    render: ({ id }) => <div className="demo-display">
      <p id={id('display-sm')}>Заголовок раздела</p><p id={id('display-lg')}>14.4×</p>
    </div>,
  },
  {
    group: 'Поверхности', key: 'slides', title: 'Слайды', name: 'Deck · Slide', nav: 'Слайды',
    states: { cover: 'Обложка', fact: 'Факт', comparison: 'Две колонки' }, roles: '--slide-width, --slide-height, --slide-pad-block, --slide-pad-inline, --fs-display-*, --accent',
    jsx: '<Deck layout="storyboard" inspect><SlideCover title="Burn-rate" /></Deck>',
    note: 'Холст 16:9 масштабируется целиком. inspect отмечает переполнение и пересечения. Шрифты и переносы проверяйте и в сборке доклада.',
    render: ({ id }) => <Deck layout="storyboard" inspect>
      <SlideCover id={id('cover')} title={post.title} subtitle="SRE-митап, 20 минут" />
      <SlideSection kicker="акт первый" title="Как было устроено" page="2" />
      <SlideFact id={id('fact')} value="14.4×" caption="отношение доли ошибок за час к допустимой" page="3" />
      <SlideBullets title="Что ломается" items={['Размерность метрики теряется', 'Алерт срабатывает поздно', 'Дежурный не понимает порог']} page="4" />
      <SlideQuote author="из постмортема" page="5"><p>Митигируй раньше, чем чинишь.</p></SlideQuote>
      <SlideTwoCols id={id('comparison')} title="Было и стало"
        left={<p>Порог на абсолютном числе ошибок. Срабатывает на всплеске и молчит на медленной утечке.</p>}
        right={<p>Порог на скорости сгорания. Одинаково ловит и всплеск, и утечку.</p>} page="6" />
      <SlideStatement page="7">Надёжность — это фича, а не отдел</SlideStatement>
      <SlideOutro title="Куда дальше" links={['jtprog.ru/burn-rate', 't.me/jtprogru']} page="8" />
    </Deck>,
  },
  {
    group: 'Сценарии', key: 'talks', title: 'Раскадровки докладов', name: 'Deck · SlideCover · SlideSection · SlideBullets · SlideStatement',
    states: { 'cyber-model-infosys': 'Обратная связь', 'cyber-retry': 'Ретрай-шторм', pkbd: 'Личная база знаний', 'pkbd-questions': 'Вопросики?' },
    roles: '--slide-width, --slide-height, --fs-display-sm, --fg-muted',
    jsx: '<Deck layout="storyboard" inspect><SlideCover title="Личная база знаний" /><SlideSection title="Какие инструменты бывают?" /></Deck>',
    note: 'Выбранные кадры из cyber-model-infosys (03297d6) и pkbd (a9a298c). Номера исходные. Это адаптация для DS: вместо LoopChain — список, вместо questions — тезис. Шрифты и переносы в Slidev отличаются.',
    render: ({ id }) => <>
      <h3 id={id('cyber-model-infosys')} className="demo-talk">Обратная связь · 2026</h3>
      <Deck layout="storyboard" inspect role="group" aria-labelledby={id('cyber-model-infosys')}>
        <SlideCover title={<>Обратная связь,<br />которая держит сервис в норме —<br />и которая его роняет</>}
          footer="Москва, 2026" mascot={mascot} />
        <SlideSection title="Положительная обратная связь" page={12} mascot={mascot} />
        <SlideBullets id={id('cyber-retry')} title="Ретрай-шторм: как замыкается петля" page={13} items={[
          'При 200 запросах в секунду база недоступна 5 секунд.',
          'На каждый отказ клиент делает ещё две попытки.',
          'Нагрузка утраивается. База снова доступна, а сервер всё ещё перегружен.',
        ]} />
        <SlideStatement page={20}>Триггеры будут всегда. Надёжной систему делает то, что её собственные петли не могут их усилить.</SlideStatement>
      </Deck>
      <h3 id={id('pkbd')} className="demo-talk">Личная база знаний · 2025</h3>
      <Deck layout="storyboard" inspect role="group" aria-labelledby={id('pkbd')}>
        <SlideCover title="Личная база знаний" subtitle="Что это за зверь такой…" footer="Михаил Савин · 2025" mascot={mascot} />
        <SlideSection title="Что это такое и зачем оно надо?" page={4} mascot={mascot} />
        <SlideSection title="Какие инструменты бывают?" page={13} mascot={mascot} />
        <SlideSection title="Как её вести и почему будет больно?" page={19} mascot={mascot} />
        <SlideSection title="Почему её стоит начать вести сейчас?" page={25} mascot={mascot} />
        <SlideBullets title="Итоги" page={27} items={['Структурирует знания', 'Страдать всё равно придётся', 'Чем раньше начнёшь — тем проще будет потом']} />
        <SlideStatement id={id('pkbd-questions')} page={29} mascot={mascot}>Вопросики?</SlideStatement>
      </Deck>
    </>,
  },
  {
    group: 'Сценарии', key: 'engineering', title: 'Инженерный доклад', name: 'Slide · SlideTwoCols',
    states: compositions, roles: '--chart-1, --fg-muted, --bg-elev, --border-strong, --accent-soft, --code-bg, --code-fg',
    jsx: '<Deck layout="storyboard" inspect><SlideTwoCols title="Выбор" left="Откат" right="Реплика" page={5} /></Deck>',
    note: 'Данные учебные. После однострочного заголовка остаётся около 852 × 358 px, в двух колонках — по 406 px. Если inspect показывает ошибку, сократите подписи или разделите слайд. Ограничения и перенос в Slidev — в skills/mishka-deck.',
    render: ({ id }) => <EngineeringSlides id={id} />,
  },
  {
    group: 'Поверхности', key: 'business-card', title: 'Визитка', name: 'BusinessCard',
    states: { front: 'Лицевая сторона', back: 'Оборот' }, roles: '--card-width, --card-bleed, --card-safe',
    jsx: '<BusinessCard guides name="Михаил Савин" role="SRE" />',
    note: 'Размеры заданы в миллиметрах. На узком экране прокручивайте макет по горизонтали.',
    render: ({ id }) => <div className="card-examples">
      <BusinessCard id={id('front')} guides name="Михаил Савин" role="SRE · «Мишка на сервере»" />
      <BusinessCard id={id('back')} guides side="back" contacts={['jtprog.ru', 'savinmi.ru', 't.me/jtprogru', 'jtprogru@gmail.com']} />
    </div>,
  },
  {
    group: 'Компоненты', key: 'cta', title: 'Призыв к действию', name: 'CtaCard',
    states: { 'cta-example': 'Обычная', subscribe: 'Telegram' }, roles: '--cta-fg, --cta-bg, --cta-hover-bg, --cta-icon-fg, --cta-telegram-icon',
    jsx: '<CtaCard variant="telegram" icon={<Icon name="send" />} title="Канал" actionLabel="Подписаться" href="#footer" />',
    note: 'Telegram меняет только цвет иконки. Кнопка ведёт к контактам в подвале витрины.',
    render: ({ id, href }) => <>
      <CtaCard id={id('cta-example')} icon={<Icon name="link" size={20} />}
        title="Расчёт burn-rate" actionLabel="К примеру" href={href('burn-rate-code')} />
      <CtaCard id={id('subscribe')} variant="telegram" icon={<Icon name="send" size={20} />}
        title="Канал «Мишка на сервере»" text="Короткие заметки между постами." actionLabel="Подписаться" href={href('footer')} />
    </>,
  },
];
