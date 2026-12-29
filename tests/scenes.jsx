import { flushSync } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { LocaleSample } from './locale.mjs';
import hljs from 'highlight.js/lib/common';
import {
  BusinessCard, Callout, CodeBlock, Collapse, CompactCard, Container, CtaCard, Deck, Grid, PageHeader, PostCard,
  ProjectCard, Prose, SectionTitle, Sheet, SiteHeader, Slide, SlideBullets, SlideCover, SlideFact,
  SlideOutro, SlideQuote, SlideSection, SlideStatement, SlideTwoCols, Tag, ThemeProvider, ThemeToggle,
} from '../dist/index.js';

const nav = [{ label: 'Статьи', href: '#article', active: true }, { label: 'Проекты', href: '#cards' }];
const command = 'kubectl rollout undo deploy/api -n prod';
const code = `${command}\n  echo '<api> & worker'  # ${'x'.repeat(160)}\n`;
const highlight = text => hljs.highlight(text, { language: 'bash' }).value;

function Web() {
  return <>
    <SiteHeader nav={nav} />
    <Container width="narrow">
      <article id="article">
        <PageHeader kicker="Эксплуатация" title="Откат релиза" meta="12 января · 3 минуты" />
        <Prose>
          <p>Проверьте <a href="https://example.org/api">состояние API</a> перед откатом.</p>
          <Callout type="warn" title="Миграции">Убедитесь, что старая версия читает новую схему.</Callout>
          <table><tbody><tr><th>Сервис</th><td>production_eu_west_api_worker_000001_replica_01</td></tr></tbody></table>
        </Prose>
      </article>
      <CodeBlock code={code} lang="bash" highlight={highlight} />
      <Grid id="cards">
        <PostCard title="Дежурства" href="#post" pinned categories={[{ label: 'SRE', href: '#sre' }]} />
        <ProjectCard name="uptime" href="#project" status="maintenance" lang="Go" />
        <CompactCard title="Архив" href="#archive" />
        <ProjectCard name="checks" href="#checks" status="featured" />
      </Grid>
      <div id="nested" style={{ maxWidth: 320 }}>
        <SiteHeader nav={nav} showThemeToggle={false} />
        <CodeBlock code={command} lang="bash" copyable={false} highlight={highlight} />
      </div>
    </Container>
  </>;
}

const calloutTypes = ['note', 'tip', 'important', 'warn', 'danger'];

function Callouts() {
  const notes = calloutTypes.map(type => <Callout key={type} type={type}>
    <p>Проверьте <a href="#api">ответ API</a>.</p>
    <p>Команда: <code>kubectl describe deployment api-{'worker'.repeat(14)}</code></p>
  </Callout>);
  return <Container>
    <div id="plain">{notes}</div>
    <Prose id="prose">{notes}</Prose>
    <Prose>
      <Callout type="warn" lang="en-GB">
        <p>Check the backup.</p>
        <Collapse summary="Details"><p>Check the latest restore.</p></Collapse>
      </Callout>
      <Callout aria-label="Справка">
        <Tag href="#api">API</Tag><button><code>OK</code></button><a href="#api" role="button">OK</a>
        <pre><code>echo OK</code></pre>
      </Callout>
    </Prose>
  </Container>;
}

function Contrast() {
  const content = <>
    {calloutTypes.map(type => (
      <Callout key={type} type={type} title={type}><p>Проверьте <a href="#api">ответ API</a>: <code>curl -I</code>.</p></Callout>
    ))}
    <CtaCard title="Канал" text="Заметки дежурного" actionLabel="Подписаться" href="#channel" />
  </>;
  return <Container>
    <div style={{ container: 'site-header / inline-size' }}>
      <nav className="header__nav"><a href="#posts" aria-current="page">Статьи</a></nav>
    </div>
    <Tag href="#tag">Тег</Tag>
    <Tag variant="category" href="#plain">Без цвета</Tag>
    <Tag variant="category" color="#d20f39" href="#sre">SRE</Tag>
    <Tag variant="cloud" count={0} href="#cloud">Облако</Tag>
    <CodeBlock code={command} kind="file" lang="bash" filename="Rollback.sh" wrap lineNumbers highlightLines={[1]} />
    {['active', 'featured', 'maintenance', 'archived'].map(status =>
      <ProjectCard key={status} name={status} status={status} lang="Go" href={`#${status}`} />)}
    <PostCard title="Дежурства" pinned date="14 марта" href="#post" />
    <CompactCard title="Архив" meta="14 марта" href="#archive" />
    <div id="plain">{content}</div>
    <Prose id="prose">{content}</Prose>
  </Container>;
}

function Posts() {
  const post = {
    title: 'Как дежурный отличает кратковременный всплеск ошибок от исчерпания бюджета за месяц',
    href: '#post', date: '14 марта 2026', readingTime: '9 минут',
    excerpt: 'При SLO 99,9 % на ошибки остаётся 0,1 % запросов. '.repeat(10),
    categories: [{ label: 'Дежурства', href: '#on-call' }, { label: 'SRE', href: '#sre' }],
  };
  const cover = { src: '/assets/cover.svg' };
  return <Container className="post-list">
    <PostCard {...post} variant="featured" cover={cover} />
    <PostCard {...post} pinned headingAs="h3" excerptLines={2} />
    <PostCard {...post} variant="compact" headingAs="h4" pinned pinnedLabel="Pinned" />
    <PostCard variant="featured" title="Без обложки" href="#minimal" pinned />
    <div style={{ maxWidth: 288 }}>
      <PostCard {...post} cover={cover} />
      <CompactCard title={<span>{post.title}</span>} href="#archive" meta={post.date} cover={cover} />
    </div>
  </Container>;
}

function Resume() {
  return <>
    <PageHeader title="Анна Орлова" lede="Инженер по надёжности" />
    <SectionTitle>Опыт работы</SectionTitle>
    <Prose><p>С 2022 года отвечаю за инфраструктуру и дежурства команды API.</p></Prose>
    <a href="https://example.org">Портфолио</a>
  </>;
}

const mascot = <img src="/brand/mascot.svg" alt="" width={170} />;
function Slides({ layout }) {
  return <Deck layout={layout} inspect>
    <SlideCover title={<>Обратная связь,<br />которая держит сервис в норме —<br />и которая его роняет</>}
      footer="Москва, 2026" mascot={mascot} />
    <SlideSection title="Как её вести и почему будет больно?" mascot={mascot} page={2} footer="Личная база знаний" />
    <SlideFact value="14.4×" caption="Порог, за которым бюджет горит слишком быстро" page={3} />
    <SlideBullets title="Что ломается" items={['Алерт срабатывает поздно', 'Дежурный не понимает порог']} page={4} />
    <SlideQuote author="из постмортема" page={5}><p>Митигируй раньше, чем чинишь.</p></SlideQuote>
    <SlideTwoCols title="Было и стало" left={<p>Порог на абсолютном числе ошибок.</p>}
      right={<p>Порог на скорости сгорания бюджета.</p>} page={6} />
    <SlideStatement page={7}>Надёжность — это фича, а не отдел</SlideStatement>
    <SlideOutro title="Куда дальше" links={[<a href="#contact">jtprog.ru/burn-rate</a>, 't.me/jtprogru']} page={8} />
  </Deck>;
}

const scenes = {
  column: <Slides layout="column" />,
  storyboard: <Slides layout="storyboard" />,
  overflow: <Slide inspect page={9} footer="Подвал" mascot={mascot}>
    <p>Короткий текст</p>
  </Slide>,
  web: <Web />,
  code: <Container>
    <CodeBlock id="yaml" lang="yaml" filename="clusters/Production/monitoring/PrometheusRule-ErrorBudgetBurn.yaml"
      code={`metadata:\n  name: ${'api-'.repeat(32)}worker\n  description: '<api> & worker'  \n`}
      copyLabel="Скопировать YAML" />
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 288px)' }}>
      <CodeBlock id="command" code={command} lang="bash" />
      <CodeBlock id="log" filename="logs/API.log" copyable={false} code="<api> & worker" highlight={() => null} />
      <CodeBlock id="plain" copyable={false} code="Total in 842 ms" highlight={() => null} />
    </div>
  </Container>,
  posts: <Posts />,
  contrast: <Contrast />,
  callouts: <Callouts />,
  providers: <>
    <ThemeProvider mode="scoped" defaultTheme="light">Внутреннее состояние <ThemeToggle /></ThemeProvider>
    <ThemeProvider mode="scoped" theme="light">Фиксированная тема <ThemeToggle /></ThemeProvider>
  </>,
  resume: <Container width="narrow"><Resume /></Container>,
  paper: <><div className="sheet-preview">
    <Sheet><Resume /></Sheet>
    <Sheet data-theme="dark">
      <SectionTitle>Приложение</SectionTitle>
      <Prose data-theme="dark">
        <p>Для связи: anna@example.org</p>
        <table>
          <caption>Опыт работы</caption>
          <thead><tr><th>Год</th><th>Проект</th></tr></thead>
          <tbody><tr><td>2026</td><td>Мониторинг API</td></tr></tbody>
        </table>
      </Prose>
      <PostCard title="Статья" href="https://example.org/post" cover={{ src: '/assets/cover.svg' }} />
      <CompactCard title="Архив" href="https://example.org/archive" />
      <ProjectCard name="API" href="https://example.org/project" />
      <article className="lp-card">
        <h3 className="lp-card__title">Свежие посты</h3>
        <a className="lp-card__link" aria-label="Свежие посты" href="https://example.org/latest" />
      </article>
      <nav><a href="#start">Меню</a></nav>
    </Sheet>
  </div>
    <BusinessCard name="Анна Орлова" role="SRE" guides />
    <BusinessCard side="back" contacts={['anna@example.org', 'example.org']} /></>,
  slides: <Deck><SlideCover title="Надёжность API" subtitle="От метрики к решению" />
    <SlideFact value="99,95 %" caption="Доступность за 30 дней" /></Deck>,
};
const root = document.getElementById('scene');
if (root.dataset.name === 'locale') {
  hydrateRoot(root, <LocaleSample />, { onRecoverableError(error) { throw error; } });
} else {
  flushSync(() => createRoot(root).render(
    <ThemeProvider defaultTheme={document.documentElement.dataset.theme}>{scenes[root.dataset.name]}</ThemeProvider>,
  ));
}
