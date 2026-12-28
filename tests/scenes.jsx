import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import hljs from 'highlight.js/lib/common';
import {
  BusinessCard, Callout, CodeBlock, CompactCard, Container, Deck, Grid, PageHeader, PostCard,
  ProjectCard, Prose, SectionTitle, Sheet, SiteHeader, SlideCover, SlideFact, ThemeProvider, ThemeToggle,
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

function Resume() {
  return <>
    <PageHeader title="Анна Орлова" lede="Инженер по надёжности" />
    <SectionTitle>Опыт работы</SectionTitle>
    <Prose><p>С 2022 года отвечаю за инфраструктуру и дежурства команды API.</p></Prose>
    <a href="https://example.org">Портфолио</a>
  </>;
}

const scenes = {
  web: <Web />,
  providers: <>
    <ThemeProvider mode="scoped" defaultTheme="light">Внутреннее состояние <ThemeToggle /></ThemeProvider>
    <ThemeProvider mode="scoped" theme="light">Фиксированная тема <ThemeToggle /></ThemeProvider>
  </>,
  resume: <Container width="narrow"><Resume /></Container>,
  paper: <><Sheet><Resume /></Sheet><Sheet>Приложение</Sheet>
    <BusinessCard name="Анна Орлова" role="SRE" guides />
    <BusinessCard side="back" contacts={['anna@example.org', 'example.org']} /></>,
  slides: <Deck><SlideCover title="Надёжность API" subtitle="От метрики к решению" />
    <SlideFact value="99,95 %" caption="Доступность за 30 дней" /></Deck>,
};
const root = document.getElementById('scene');
flushSync(() => createRoot(root).render(
  <ThemeProvider defaultTheme={document.documentElement.dataset.theme}>{scenes[root.dataset.name]}</ThemeProvider>,
));
