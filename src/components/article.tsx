import { useEffect, useRef, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { useLocale } from './LocaleProvider';

export interface HeadingAnchorProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  targetId: string;
  label: string;
}

export function HeadingAnchor({ targetId, label, className, children = '#', ...rest }: HeadingAnchorProps) {
  const { messages } = useLocale(rest.lang);
  return <a className={['heading-anchor', className].filter(Boolean).join(' ')} href={`#${encodeURIComponent(targetId)}`}
    aria-label={messages.sectionLink.replace('{title}', () => label)} {...rest}>{children}</a>;
}

export interface TocItem {
  id: string;
  label: string;
  level: 2 | 3 | 4 | 5 | 6;
}

// Вложенность задаёт ближайший предшествующий заголовок меньшего уровня.
function tocList(items: readonly TocItem[], active?: TocItem): ReactNode {
  const rows = [];
  for (let i = 0; i < items.length;) {
    const item = items[i++]!;
    const start = i;
    while (i < items.length && items[i]!.level > item.level) i++;
    rows.push(<li key={item.id}>
      <a href={`#${encodeURIComponent(item.id)}`} aria-current={active === item ? 'location' : undefined}>{item.label}</a>
      {i > start && tocList(items.slice(start, i), active)}
    </li>);
  }
  return <ol>{rows}</ol>;
}

export interface TableOfContentsProps {
  items: readonly TocItem[];
  /** Без contentId раздел задаёт движок, обработчик прокрутки не нужен. */
  currentId?: string;
  /** ID только тела статьи, без оглавления, рекомендаций и подвала. */
  contentId?: string;
  progress?: boolean;
  /** По умолчанию раскрывать при переходе в боковую колонку. */
  tocOpen?: boolean;
}

export function TableOfContents({ items, currentId, contentId, progress = false, tocOpen }: TableOfContentsProps) {
  const { messages } = useLocale();
  const details = useRef<HTMLDetailsElement>(null);
  const [reading, setReading] = useState<{ id: string; percent: number | null }>({ id: '', percent: null });
  const active = items.find(item => item.id === (currentId ?? (contentId && reading.id)));
  const visible = items.length >= 2;

  useEffect(() => {
    const panel = details.current;
    if (!panel || tocOpen !== undefined) return;
    // Порог задаёт только CSS. Внутри одного режима сохраняем выбор читателя.
    let wide: boolean | undefined;
    let frame = 0;
    const resize = new ResizeObserver(() => {
      const sidebar = getComputedStyle(panel.parentElement!).gridColumnStart === '2';
      if (sidebar === wide) return;
      wide = sidebar;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { panel.open = sidebar; });
    });
    resize.observe(panel);
    return () => { resize.disconnect(); cancelAnimationFrame(frame); };
  }, [visible, tocOpen]);

  useEffect(() => {
    const doc = details.current?.ownerDocument;
    const body = contentId && doc?.getElementById(contentId);
    if (!doc || !body) return;
    const win = doc.defaultView!;
    const headings = items.flatMap(item => {
      const target = doc.getElementById(item.id);
      return target && body.contains(target) ? [target] : [];
    });
    const first = headings[0];
    if (!first) return;
    let frame = 0;
    const measure = () => {
      // Та же линия, на которой браузер останавливается по ссылке на заголовок.
      const offset = parseFloat(win.getComputedStyle(first).scrollMarginTop)
        + (parseFloat(win.getComputedStyle(doc.documentElement).scrollPaddingTop) || 0);
      const rect = body.getBoundingClientRect();
      const distance = rect.height - (win.innerHeight - offset);
      const percent = progress && distance > 0 ? Math.round(100 * Math.max(0, Math.min(1, (offset - rect.top) / distance))) : null;
      let id = '';
      if (rect.bottom <= offset || (rect.bottom <= win.innerHeight && win.scrollY + win.innerHeight >= doc.documentElement.scrollHeight - 1)) {
        id = headings[headings.length - 1]!.id;
      } else if (rect.top <= offset + 1) {
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top > offset + 1) break;
          id = heading.id;
        }
      }
      setReading(prev => prev.id === id && prev.percent === percent ? prev : { id, percent });
    };
    function schedule() {
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(measure);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(body);
    win.addEventListener('scroll', schedule);
    win.addEventListener('resize', schedule);
    return () => {
      resize.disconnect();
      win.cancelAnimationFrame(frame);
      win.removeEventListener('scroll', schedule);
      win.removeEventListener('resize', schedule);
    };
  }, [items, contentId, progress]);

  useEffect(() => {
    const panel = details.current;
    if (!panel?.open || panel.matches(':focus-within')) return;
    const link = panel.querySelector<HTMLElement>('[aria-current]');
    const nav = link?.closest('nav');
    if (!nav || !link) return;
    // scrollIntoView сдвинул бы и статью.
    const box = nav.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    if (row.top < box.top) nav.scrollTop += row.top - box.top;
    else if (row.bottom > box.bottom) nav.scrollTop += row.bottom - box.bottom;
  }, [active]);

  if (!visible) return null;
  return <aside className="toc" aria-label={messages.contents}>
    <details className="toc__details" ref={details} open={tocOpen}>
      <summary className="toc__summary">{messages.contents}
        {active && <span className="toc__current">{active.label}</span>}
      </summary>
      <nav className="toc__nav" aria-label={messages.contents} onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target as Element).closest('a')) return;
        const panel = details.current!;
        if (getComputedStyle(panel.parentElement!).position === 'static' && contentId) panel.open = false;
      }}>
        {tocList(items, active)}
      </nav>
    </details>
    {progress && contentId && reading.percent !== null && <progress className="toc__progress" aria-label={messages.readingProgress} max={100} value={reading.percent} />}
  </aside>;
}
