import { StrictMode, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  Breadcrumbs, Container, Icon, PageHeader, RefreshBanner, SectionTitle, SiteFooter, SiteHeader,
  ThemeProvider, type Theme,
} from '../src/index';
import { examples, groups } from './examples';

const modes = { light: 'Светлая', dark: 'Тёмная', compare: 'Сравнить' };
const widths = ['320', '390', '768', ''];
type Mode = keyof typeof modes;

function fragment(hash: string) {
  try { return decodeURIComponent(hash.slice(1)); }
  catch { return hash.slice(1); }
}

function readView() {
  const url = new URL(location.href);
  // Освобождаем фрагмент старой ссылки для навигации по разделам.
  if (url.hash === '#light' || url.hash === '#dark') {
    url.searchParams.set('theme', url.hash.slice(1));
    url.hash = '';
    history.replaceState(history.state, '', url);
  }
  const theme = url.searchParams.get('theme');
  const mode: Mode = theme === 'light' || theme === 'dark' ? theme : 'compare';
  const width = url.searchParams.get('width') ?? '';
  return { mode, width: widths.includes(width) ? width : '', anchor: fragment(url.hash) };
}

const initialView = readView();
type View = typeof initialView;

function Catalog({ mode, anchor }: View) {
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const matches = examples.filter(item => `${item.title} ${item.name} ${Object.values(item.states).join(' ')}`.toLowerCase().includes(search));
  const prefix = mode !== 'compare' ? '' : anchor.startsWith('dark-') ? 'dark-' : 'light-';
  return (
    <nav aria-label="Указатель витрины" className="demo-catalog">
      <label>Найти пример
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Название, компонент или состояние" />
      </label>
      {!matches.length && <p role="status">Ничего не найдено. Измените запрос или очистите поле.</p>}
      <div className="demo-groups">
        {groups.map(group => {
          const items = matches.filter(item => item.group === group);
          return items.length > 0 && <div key={group}>
            <h2>{group}</h2>
            {items.map(item => {
              const state = search && Object.entries(item.states).find(([, label]) => label.toLowerCase().includes(search));
              const target = prefix + (state ? state[0] : item.key);
              return <a key={item.key} href={`#${target}`} aria-current={anchor === target ? 'location' : undefined}>
                {item.title}{state && ` · ${state[1]}`}
              </a>;
            })}
          </div>;
        })}
      </div>
    </nav>
  );
}

function Showcase({ theme, anchor, onThemeChange }: {
  theme: Theme;
  anchor: string;
  onThemeChange?: (theme: Theme) => void;
}) {
  const id = (name: string) => onThemeChange ? name : `${theme}-${name}`;
  const href = (name: string) => `#${id(name)}`;
  const nav = examples.flatMap(item => item.nav ? [{
    label: item.nav, href: href(item.key), active: [item.key, ...Object.keys(item.states)].some(key => anchor === id(key)),
  }] : []);
  const header = { nav, scrolled: true, showThemeToggle: !!onThemeChange, logoHref: href('intro') };
  return (
    <ThemeProvider mode="scoped" theme={theme} onThemeChange={onThemeChange} className="showcase">
      <SiteHeader {...header} mobileNav="auto" />
      <Container id={id('intro')}>
        <Breadcrumbs items={[
          { label: 'Главная', href: href('intro') },
          { label: 'Дизайн-система', href: href('header') },
          { label: theme === 'light' ? 'Светлая тема' : 'Тёмная тема' },
        ]} />
        <PageHeader kicker="mishka-ds 0.1.0" title="Мишка на сервере"
          lede="Токены, шрифты и компоненты одной системы: блог, резюме, презентации, схемы." meta={`тема: ${theme}`} />
        <RefreshBanner>Собрано из hugo-mishka, BRANDING 0.2.</RefreshBanner>
        {examples.map(item => (
          <section key={item.key} aria-labelledby={id(item.key)}>
            <SectionTitle id={id(item.key)} tabIndex={-1}><a href={href(item.key)}>{item.title}</a></SectionTitle>
            <div className="demo-states">
              <strong>{item.name}</strong>
              {Object.entries(item.states).map(([key, label]) => <a key={key} href={href(key)}>{label}</a>)}
            </div>
            <details className="demo-notes">
              <summary>Пример JSX, роли и ограничения</summary>
              <code>{item.jsx}</code>
              <p>Роли: <code>{item.roles}</code></p>
              <p>{item.note}</p>
            </details>
            {item.render({ id, href, header, anchor })}
          </section>
        ))}
      </Container>
      <SiteFooter id={id('footer')}
        copyright={<>© 2026 Михаил Савин. Тексты — CC BY-NC-SA 4.0.</>}
        commit={{ sha: '2673c50', href: href('intro') }}
        powered={<>Собрано Hugo и темой mishka</>}
        nav={{ heading: 'Разделы', items: [{ label: 'Архив', href: href('posts') }, { label: 'Теги', href: href('tags') }, { label: 'RSS', href: href('recent') }] }}
        social={{
          heading: 'Связь',
          links: [
            { icon: <Icon name="send" size={20} />, label: 'Telegram', href: href('cta') },
            { icon: <Icon name="link" size={20} />, label: 'GitHub', href: href('projects') },
          ],
        }}
      />
    </ThemeProvider>
  );
}

// Только CSS: React и история остаются в оболочке, второй клиент live reload не нужен.
const frameHtml = `<!doctype html><html lang="ru"><head><base target="_parent">
  <link rel="stylesheet" href="./demo.css"></head><body></body></html>`;

async function showAnchor(doc: Document, anchor: string, id = anchor) {
  if (!anchor) return;
  const focused = doc.activeElement;
  // При полной навигации Firefox сам фокусирует фрагмент на load, сбивая ранний Tab.
  if (doc === document && doc.readyState !== 'complete') {
    await new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
  }
  await doc.fonts.ready;
  await new Promise(requestAnimationFrame);
  if (fragment(location.hash) !== anchor || !doc.defaultView) return;
  const target = doc.getElementById(id);
  if (!target) return;
  if (id !== anchor) {
    // Вторая колонка показывает тот же пример, не перехватывая прокрутку страницы.
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
    const padding = parseFloat(getComputedStyle(doc.documentElement).scrollPaddingTop) || 0;
    doc.defaultView.scrollBy(0, target.getBoundingClientRect().top - margin - padding);
    return;
  }
  // Пока загружались шрифты, читатель уже мог перейти к следующей ссылке.
  if (doc.activeElement !== focused && doc.activeElement !== doc.body && doc.activeElement !== target) return;
  target.scrollIntoView();
  if (target.matches('[tabindex="-1"]') && !doc.activeElement?.matches('button') && !target.contains(doc.activeElement)) {
    target.focus({ preventScroll: true });
  }
}

function Frame({ theme, view, children }: { theme: Theme; view: View; children: ReactNode }) {
  const [body, setBody] = useState<HTMLElement | null>(null);
  const { mode, anchor, width } = view;
  useEffect(() => {
    // Firefox при Tab сначала фокусирует документ iframe, не сопоставляя его с :focus.
    const win = body?.ownerDocument.defaultView;
    if (!win) return;
    const mark = (event: FocusEvent) => win.frameElement?.toggleAttribute('data-document-focus',
      event.type === 'focus' && event.target === win.document);
    win.addEventListener('focus', mark, true);
    win.addEventListener('blur', mark, true);
    return () => {
      win.removeEventListener('focus', mark, true);
      win.removeEventListener('blur', mark, true);
    };
  }, [body]);
  useEffect(() => {
    if (!body) return;
    const doc = body.ownerDocument;
    // srcdoc запоминает адрес при загрузке, а pushState меняет его только у родителя.
    doc.querySelector('base')!.href = location.href;
    showAnchor(doc, anchor, mode === 'compare' ? anchor.replace(/^(light|dark)-/, `${theme}-`) : anchor);
  }, [body, theme, view]);

  return <div className="demo-viewport">
    <iframe title={`${modes[theme]} · ${width} px`} width={width} srcDoc={frameHtml}
      onLoad={event => setBody(event.currentTarget.contentDocument!.body)} />
    {body && createPortal(children, body)}
  </div>;
}

function Demo() {
  const [view, setView] = useState(initialView);
  const { mode, anchor, width } = view;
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
    if (!width) showAnchor(document, anchor);
  }, [mode, anchor, width]);

  function select(next: Mode, size = width) {
    if (mode === next && width === size) return;
    const url = new URL(location.href);
    if (size) url.searchParams.set('width', size);
    else url.searchParams.delete('width');
    if (next === 'compare') {
      url.searchParams.delete('theme');
      if (mode !== next && anchor && anchor !== 'content') url.hash = `${mode}-${anchor}`;
    } else {
      url.searchParams.set('theme', next);
      url.hash = anchor.replace(/^(light|dark)-/, '');
    }
    history.pushState(null, '', url);
    setView(readView());
  }

  // Повторный клик по текущему фрагменту не вызывает hashchange, а цель живёт в iframe.
  function repeatAnchor(event: MouseEvent) {
    if (width && anchor && (event.target as Element).closest('a')?.hash === location.hash) setView(readView());
  }

  const themes: Theme[] = mode === 'compare' ? ['light', 'dark'] : [mode];
  return <div onClick={repeatAnchor}>
    <div className="demo-tools" data-theme={mode === 'compare' ? 'light' : mode}>
      <a className="skip-link" href="#content">К содержимому</a>
      <Container>
        <div className="demo-toolbar">
          <strong>Витрина mishka-ds</strong>
          <div className="demo-modes" role="group" aria-label="Режим витрины">
            {(Object.keys(modes) as Mode[]).map(value => (
              <button key={value} type="button" aria-pressed={mode === value} onClick={() => select(value)}>{modes[value]}</button>
            ))}
          </div>
          <div className="demo-modes" role="group" aria-label="Ширина примера">
            {widths.map(size => (
              <button key={size} type="button" aria-pressed={width === size} onClick={() => select(mode, size)}>{size ? `${size} px` : 'Полная'}</button>
            ))}
          </div>
        </div>
        <Catalog {...view} />
      </Container>
    </div>
    <main id="content" tabIndex={-1} className={width ? 'demo-frames' : mode === 'compare' ? 'split' : undefined}>
      {themes.map(theme => {
        const key = mode === 'compare' ? theme : 'single';
        const example = <Showcase key={key} theme={theme} anchor={anchor} onThemeChange={mode === 'compare' ? undefined : select} />;
        return width ? <Frame key={`${key}-${width}`} theme={theme} view={view}>{example}</Frame> : example;
      })}
    </main>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Demo /></StrictMode>);
