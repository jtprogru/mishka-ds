import type { ReactNode } from 'react';
import { compositions, EngineeringSlides } from './engineering';
import {
  Badge, BusinessCard, Callout, CodeBlock, Collapse, CompactCard, CtaCard, Deck, Grid, Icon,
  Kbd, PostCard, ProjectCard, Prose, Quote, SiteHeader, SlideBullets, SlideCover, SlideFact,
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
  render: (context: { id: (key: string) => string; href: (key: string) => string; header: SiteHeaderProps }) => ReactNode;
}

const sample = `apiVersion: v1
kind: Pod
metadata:
  name: mishka
spec:
  containers:
    - name: app
      image: ghcr.io/jtprogru/mishka:0.1.0`;

const callouts = ['note', 'tip', 'important', 'warn', 'danger'] as const;

export const examples: Example[] = [
  {
    group: 'Компоненты', key: 'header', title: 'Мобильная навигация', name: 'SiteHeader',
    states: { 'header-auto': 'auto · RU / EN', 'header-inline': 'inline', 'header-menu': 'menu' },
    roles: '--header-height, --fg, --accent',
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
    states: Object.fromEntries(callouts.map(type => [`callout-${type}`, type])),
    roles: '--c-note, --c-tip, --c-important, --c-warn, --c-danger',
    jsx: '<Callout type="warn" title="Внимание">Проверьте резервную копию.</Callout>',
    note: 'Тип врезки передают иконка и заголовок. Не полагайтесь только на цвет.',
    render: ({ id, href }) => callouts.map(type => (
      <Callout key={type} id={id(`callout-${type}`)} type={type} title={type}>
        <p>Перед публикацией проверьте <a href={href('code-block')}>команду сборки</a>: <code>hugo --gc --minify</code>.</p>
      </Callout>
    )),
  },
  {
    group: 'Компоненты', key: 'code', title: 'Код и клавиши', name: 'CodeBlock · Kbd · Collapse', nav: 'Код',
    states: { 'code-block': 'YAML с копированием', 'code-collapse': 'Bash без кнопки' },
    roles: '--code-bg, --code-fg, --syn-*', jsx: '<CodeBlock lang="bash" code="hugo --gc --minify" />',
    note: 'Для копирования нужен доступ к буферу обмена. Длинные строки прокручиваются внутри блока.',
    render: ({ id }) => <>
      <CodeBlock id={id('code-block')} lang="yaml" code={sample} />
      <Prose><p>Свернуть панель — <Kbd keys="Cmd+Shift+P" />, режим чтения — <Kbd keys={['f']} />.</p></Prose>
      <Collapse id={id('code-collapse')} summary="Длинный вывод команды">
        <CodeBlock lang="bash" code="$ hugo --gc --minify\nStart building sites …\nTotal in 842 ms" copyable={false} />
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
    jsx: '<div className="post-list"><PostCard pinned title="Burn-rate" href="#slides" /><PostCard title="Зрелость DIS" href="#quotes" /></div>',
    note: 'Отступ между карточками задаёт список post-list. Заголовок и категории — разные ссылки.',
    render: ({ id, href }) => <div className="post-list">
      <PostCard id={id('burn-rate')} pinned title="Burn-rate — что тут не так" href={href('slides')}
        date="2026-03-14 · 9 минут"
        excerpt="Скорость сгорания бюджета ошибок — не скорость. Разбираем размерность и почему 14.4× это не «в 14 раз быстрее»."
        categories={[
          { label: 'SRE', href: href('sre'), color: 'var(--chart-1)' },
          { label: 'Дежурства', href: href('on-call') },
        ]} />
      <PostCard id={id('maturity')} title="Зрелость DIS без религии" href={href('quotes')}
        date="2026-02-02 · 12 минут"
        excerpt="Модель зрелости полезна ровно до того момента, когда её начинают защищать вместо того, чтобы применять."
        categories={[{ label: 'DevOps', href: href('devops'), color: 'var(--chart-2)' }]} />
    </div>,
  },
  {
    group: 'Компоненты', key: 'projects', title: 'Проекты', name: 'ProjectCard', nav: 'Проекты',
    states: { featured: 'featured', active: 'active', maintenance: 'maintenance', archived: 'archived' },
    roles: '--bg-elev, --border, --accent', jsx: '<ProjectCard name="srekit" href="#code" status="featured" />',
    note: 'Вся карточка — одна ссылка. Для длинного статуса используйте statusLabel: он переносится на узком экране.',
    render: ({ id, href }) => <Grid>
      <ProjectCard id={id('featured')} name="srekit" href={href('posts')} lang="Go" status="featured" description="CLI для SRE-артефактов: постмортемы, runbook’и, SLO." />
      <ProjectCard id={id('active')} name="hostsctl" href={href('code')} lang="Rust" description="Управление /etc/hosts из терминала." />
      <ProjectCard id={id('maintenance')} name="old-thing" href={href('callout-warn')} lang="Python" status="maintenance" statusLabel="Только исправления ошибок" description="Живёт, но новых фич не будет." />
      <ProjectCard id={id('archived')} name="dead-thing" href={href('quotes')} lang="Perl" status="archived" description="Закрыт, оставлен для истории." />
    </Grid>,
  },
  {
    group: 'Сценарии', key: 'recent', title: 'Свежее', name: 'CompactCard · Grid',
    states: { 'recent-ru': 'RU', 'recent-en': 'EN' }, roles: '--bg-elev, --gap-md',
    jsx: '<CompactCard title="Error budget" href="#posts" />',
    note: 'Grid с variant="two" переключается на две колонки от 768 px ширины окна, а не контейнера.',
    render: ({ id, href }) => <Grid variant="two">
      <CompactCard id={id('recent-ru')} title="Как я перестал бояться и полюбил error budget" href={href('burn-rate')} meta="2026-01-20" />
      <CompactCard id={id('recent-en')} lang="en" title="IndexNow in one evening" href={href('maturity')} meta="2025-12-11" />
    </Grid>,
  },
  {
    group: 'Основы', key: 'palette', title: 'Палитра графиков', name: 'Chart',
    states: { 'chart-series': 'Восемь серий' }, roles: '--chart-1 … --chart-8', jsx: '<span style={{ background: "var(--chart-1)" }} />',
    note: 'Порядок подобран для различимости соседних серий. Подписывайте каждую линию: одного цвета недостаточно.',
    render: ({ id }) => <div id={id('chart-series')} className="demo-palette">
      {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <span key={i}>
        <i style={{ background: `var(--chart-${i})` }} />Серия {i}
      </span>)}
    </div>,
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
    states: { cover: 'Обложка', fact: 'Факт', comparison: 'Две колонки' }, roles: '--slide-width, --slide-height, --fs-display-*, --accent',
    jsx: '<Deck layout="storyboard" inspect><SlideCover title="Burn-rate" /></Deck>',
    note: 'Холст 16:9 масштабируется целиком. inspect отмечает переполнение и пересечения. Шрифты и переносы проверяйте и в сборке доклада.',
    render: ({ id }) => <Deck layout="storyboard" inspect>
      <SlideCover id={id('cover')} title="Burn-rate — что тут не так" subtitle="SRE-митап, 20 минут" />
      <SlideSection kicker="акт первый" title="Как было устроено" page="2" />
      <SlideFact id={id('fact')} value="14.4×" caption="скорость сгорания бюджета за час" page="3" />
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
    states: { subscribe: 'С иконкой' }, roles: '--accent, --bg-elev',
    jsx: '<CtaCard title="Канал" actionLabel="Подписаться" href="#footer" />',
    note: 'В витрине кнопка ведёт к контактам в подвале, а не на внешний сайт.',
    render: ({ id, href }) => <CtaCard id={id('subscribe')} icon={<Icon name="send" size={20} />}
      title="Канал «Мишка на сервере»" text="Короткие заметки между постами." actionLabel="Подписаться" href={href('footer')} />,
  },
];
