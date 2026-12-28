import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Badge,
  Breadcrumbs,
  BusinessCard,
  Deck,
  Callout,
  CodeBlock,
  Collapse,
  CompactCard,
  Container,
  CtaCard,
  Grid,
  Icon,
  Kbd,
  PageHeader,
  PostCard,
  ProjectCard,
  Prose,
  Quote,
  RefreshBanner,
  SectionTitle,
  SiteFooter,
  SiteHeader,
  SlideBullets,
  SlideCover,
  SlideFact,
  SlideOutro,
  SlideQuote,
  SlideSection,
  SlideStatement,
  SlideTwoCols,
  Tag,
  ThemeProvider,
  ThinPlace,
  type CalloutType,
  type Theme,
} from '../src/index';

const calloutTypes: CalloutType[] = ['note', 'tip', 'important', 'warn', 'danger'];

const sample = `apiVersion: v1
kind: Pod
metadata:
  name: mishka
spec:
  containers:
    - name: app
      image: ghcr.io/jtprogru/mishka:0.1.0`;

const sections = {
  callouts: 'Врезки', code: 'Код', quotes: 'Цитаты', posts: 'Записи', projects: 'Проекты', slides: 'Слайды',
};

function Showcase({ theme, anchor, onThemeChange }: {
  theme: Theme;
  anchor: string;
  onThemeChange?: (theme: Theme) => void;
}) {
  const id = (name: string) => onThemeChange ? name : `${theme}-${name}`;
  const nav = Object.entries(sections).map(([name, label]) => ({
    label, href: `#${id(name)}`, active: anchor === id(name) || (name === 'code' && anchor === id('code-block')),
  }));
  const header = { nav, scrolled: true, showThemeToggle: !!onThemeChange, logoHref: '#' };
  return (
    <ThemeProvider mode="scoped" theme={theme} onThemeChange={onThemeChange} className="showcase">
      <SiteHeader {...header} mobileNav="auto" />
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Главная', href: '#' },
            { label: 'Дизайн-система', href: '#' },
            { label: theme === 'light' ? 'Светлая тема' : 'Тёмная тема' },
          ]}
        />

        <PageHeader
          kicker="mishka-ds 0.1.0"
          title="Мишка на сервере"
          lede="Токены, шрифты и компоненты одной системы: блог, резюме, презентации, схемы."
          meta={`тема: ${theme}`}
        />

        <RefreshBanner>Собрано из hugo-mishka, BRANDING 0.2.</RefreshBanner>

        <SectionTitle>Мобильная навигация</SectionTitle>
        <p>Шапка сверху выбирает режим по ширине. Ниже те же разделы в двух фиксированных режимах.</p>
        <div className="header-examples">
          <h3>Открытые разделы · inline</h3>
          <SiteHeader {...header} mobileNav="inline" />
          <h3>Меню · menu</h3>
          <SiteHeader {...header} mobileNav="menu" />
        </div>

        <SectionTitle id={id('callouts')}>Врезки</SectionTitle>
        {calloutTypes.map((type) => (
          <Callout key={type} type={type} title={type}>
            <p>
              Смысл несут иконка и заголовок, а не только цвет. Ссылка внутри — <a href="#">вот такая</a>, а
              команда — <code>kubectl get pods</code>.
            </p>
          </Callout>
        ))}

        <SectionTitle id={id('code')}>Код и клавиши</SectionTitle>
        <CodeBlock id={id('code-block')} lang="yaml" code={sample} />
        <Prose>
          <p>
            Свернуть панель — <Kbd keys="Cmd+Shift+P" />, режим чтения — <Kbd keys={['f']} />.
          </p>
        </Prose>
        <Collapse summary="Длинный вывод команды">
          <CodeBlock lang="bash" code="$ hugo --gc --minify\nStart building sites …\nTotal in 842 ms" copyable={false} />
        </Collapse>

        <SectionTitle id={id('quotes')}>Цитаты</SectionTitle>
        <Prose>
          <Quote cite="из постмортема">
            <p>Митигируй раньше, чем чинишь. Root cause подождёт, пользователи — нет.</p>
          </Quote>
        </Prose>
        <ThinPlace author="«Трон», 1982">
          <p>Я сражаюсь за пользователей.</p>
        </ThinPlace>

        <SectionTitle>Пилюли</SectionTitle>
        <p style={{ display: 'flex', gap: 'var(--gap-xs)', flexWrap: 'wrap', alignItems: 'center' }}>
          <Tag href="#">sre</Tag>
          <Tag href="#">kubernetes</Tag>
          <Tag variant="category" href="#" color="#d20f39">
            SRE
          </Tag>
          <Tag variant="category" href="#" color="#8839ef">
            DevOps
          </Tag>
          <Tag variant="category" href={`#${theme}-on-call`}>Дежурства</Tag>
          <Tag variant="cloud" href={`#${theme}-processes`} color="#209fb5" count={0}>Процессы</Tag>
          <Tag variant="cloud" href="#" count={14}>
            observability
          </Tag>
          <Badge variant="pinned" />
        </p>

        <SectionTitle id={id('posts')}>Карточки постов</SectionTitle>
        <PostCard
          pinned
          title="Burn-rate — что тут не так"
          href={`#${theme}-burn-rate`}
          date="2026-03-14 · 9 минут"
          excerpt="Скорость сгорания бюджета ошибок — не скорость. Разбираем размерность и почему 14.4× это не «в 14 раз быстрее»."
          categories={[
            { label: 'SRE', href: `#${theme}-sre`, color: '#d20f39' },
            { label: 'Дежурства', href: `#${theme}-on-call` },
          ]}
        />
        <PostCard
          title="Зрелость DIS без религии"
          href="#"
          date="2026-02-02 · 12 минут"
          excerpt="Модель зрелости полезна ровно до того момента, когда её начинают защищать вместо того, чтобы применять."
          categories={[{ label: 'DevOps', href: '#', color: '#8839ef' }]}
        />

        <SectionTitle id={id('projects')}>Проекты</SectionTitle>
        <Grid>
          <ProjectCard name="srekit" href="#" lang="Go" status="featured" description="CLI для SRE-артефактов: постмортемы, runbook'и, SLO." />
          <ProjectCard name="hostsctl" href="#" lang="Rust" description="Управление /etc/hosts из терминала." />
          <ProjectCard name="old-thing" href="#" lang="Python" status="maintenance" statusLabel="Только исправления ошибок" description="Живёт, но новых фич не будет." />
          <ProjectCard name="dead-thing" href="#" lang="Perl" status="archived" description="Закрыт, оставлен для истории." />
        </Grid>

        <SectionTitle>Свежее</SectionTitle>
        <Grid variant="two">
          <CompactCard title="Как я перестал бояться и полюбил error budget" href="#" meta="2026-01-20" />
          <CompactCard title="IndexNow за один вечер" href="#" meta="2025-12-11" />
        </Grid>

        <SectionTitle>Палитра графиков</SectionTitle>
        <Prose>
          <p>
            Восемь серий, порядок посчитан на максимум различимости соседей. Цвет всегда дублируется
            подписью: одной яркости тут недостаточно.
          </p>
        </Prose>
        <div style={{ display: 'flex', gap: 'var(--gap-xs)', flexWrap: 'wrap' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              style={{
                flex: '1 1 60px',
                padding: 'var(--gap-xs) var(--gap-sm)',
                borderRadius: 'var(--radius-sm)',
                background: `var(--chart-${i})`,
                color: 'var(--bg)',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--fs-xs)',
                textAlign: 'center',
              }}
            >
              {i}
            </div>
          ))}
        </div>

        <SectionTitle>Display-шкала для слайдов</SectionTitle>
        <Prose>
          <p>Эти три ступени существуют только для проекции. В вёрстке страницы их не применять.</p>
        </Prose>
        <p style={{ fontSize: 'var(--fs-display-sm)', lineHeight: 'var(--lh-tight)', fontWeight: 700, margin: 0 }}>
          Заголовок раздела
        </p>
        <p
          style={{
            fontSize: 'var(--fs-display-lg)',
            lineHeight: 'var(--lh-tight)',
            fontWeight: 700,
            margin: 0,
            color: 'var(--accent-600)',
          }}
        >
          14.4×
        </p>

        <SectionTitle id={id('slides')}>Слайды</SectionTitle>
        <Prose>
          <p>Раскадровка 16:9. Шрифты и переносы проверяйте в самом докладе на Slidev.</p>
        </Prose>
        <Deck layout="storyboard">
          <SlideCover title="Burn-rate — что тут не так" subtitle="SRE-митап, 20 минут" />
          <SlideSection kicker="акт первый" title="Как было устроено" page="2" />
          <SlideFact value="14.4×" caption="скорость сгорания бюджета за час" page="3" />
          <SlideBullets
            title="Что ломается"
            items={['Размерность метрики теряется', 'Алерт срабатывает поздно', 'Дежурный не понимает порог']}
            page="4"
          />
          <SlideQuote author="из постмортема" page="5">
            <p>Митигируй раньше, чем чинишь.</p>
          </SlideQuote>
          <SlideTwoCols
            title="Было и стало"
            left={<p>Порог на абсолютном числе ошибок. Срабатывает на всплеске и молчит на медленной утечке.</p>}
            right={<p>Порог на скорости сгорания. Одинаково ловит и всплеск, и утечку.</p>}
            page="6"
          />
          <SlideStatement page="7">Надёжность — это фича, а не отдел</SlideStatement>
          <SlideOutro title="Куда дальше" links={['jtprog.ru/burn-rate', 't.me/jtprogru']} page="8" />
        </Deck>

        <SectionTitle>Визитка</SectionTitle>
        <div className="card-examples">
          <BusinessCard guides name="Михаил Савин" role="SRE · «Мишка на сервере»" />
          <BusinessCard
            guides
            side="back"
            contacts={['jtprog.ru', 'savinmi.ru', 't.me/jtprogru', 'jtprogru@gmail.com']}
          />
        </div>

        <SectionTitle>Призыв к действию</SectionTitle>
        <CtaCard
          icon={<Icon name="send" size={20} />}
          title="Канал «Мишка на сервере»"
          text="Короткие заметки между постами."
          actionLabel="Подписаться"
          href="#"
        />

      </Container>
      <SiteFooter
        copyright={<>© 2026 Михаил Савин. Тексты — CC BY-NC-SA 4.0.</>}
        commit={{ sha: '2673c50', href: '#' }}
        powered={<>Собрано Hugo и темой mishka</>}
        nav={{ heading: 'Разделы', items: [{ label: 'Архив', href: '#' }, { label: 'Теги', href: '#' }, { label: 'RSS', href: '#' }] }}
        social={{
          heading: 'Связь',
          links: [
            { icon: <Icon name="send" size={20} />, label: 'Telegram', href: '#' },
            { icon: <Icon name="link" size={20} />, label: 'GitHub', href: '#' },
          ],
        }}
      />
    </ThemeProvider>
  );
}

type Mode = Theme | 'compare';
const modes = { light: 'Светлая', dark: 'Тёмная', compare: 'Сравнить' };

function readView(): { mode: Mode; anchor: string } {
  const url = new URL(location.href);
  // Освобождаем фрагмент старой ссылки для навигации по разделам.
  if (url.hash === '#light' || url.hash === '#dark') {
    url.searchParams.set('theme', url.hash.slice(1));
    url.hash = '';
    history.replaceState(history.state, '', url);
  }
  const theme = url.searchParams.get('theme');
  const mode = theme === 'light' || theme === 'dark' ? theme : 'compare';
  return { mode, anchor: url.hash.slice(1) };
}

const initialView = readView();

function Demo() {
  const [{ mode, anchor }, setView] = useState(initialView);
  useEffect(() => {
    const sync = () => setView(readView());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  useEffect(() => {
    // После отрисовки и восстановления прокрутки браузером при переходе назад.
    if (!anchor) return;
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (location.hash === `#${anchor}`) document.getElementById(anchor)?.scrollIntoView();
    }));
  }, [mode, anchor]);

  function select(next: Mode) {
    if (mode === next) return;
    const url = new URL(location.href);
    if (next === 'compare') {
      url.searchParams.delete('theme');
      if (anchor) url.hash = `${mode}-${anchor}`;
    } else {
      url.searchParams.set('theme', next);
      url.hash = anchor.replace(/^(light|dark)-/, '');
    }
    history.pushState(null, '', url);
    setView(readView());
  }

  return (
    <>
      <div className="demo-modes" role="group" aria-label="Режим витрины" data-theme={mode === 'compare' ? 'light' : mode}>
        {(Object.keys(modes) as Mode[]).map(value => (
          <button key={value} type="button" aria-pressed={mode === value} onClick={() => select(value)}>
            {modes[value]}
          </button>
        ))}
      </div>
      <div className={mode === 'compare' ? 'split' : undefined}>
        {mode === 'compare' ? (
          <>
            <Showcase theme="light" anchor={anchor} />
            <Showcase theme="dark" anchor={anchor} />
          </>
        ) : <Showcase theme={mode} anchor={anchor} onThemeChange={select} />}
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><Demo /></StrictMode>);
