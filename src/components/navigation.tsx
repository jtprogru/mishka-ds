import { useLocale } from './LocaleProvider';

export interface ArticleLink {
  title: string;
  href: string;
}

export interface ArticleNavigationProps {
  prev?: ArticleLink;
  next?: ArticleLink;
  label?: string;
}

export function ArticleNavigation({ prev, next, label }: ArticleNavigationProps) {
  const { messages } = useLocale();
  function link(item: ArticleLink | undefined, rel: 'prev' | 'next', caption: string) {
    if (!item?.href.trim() || !item.title.trim()) return null;
    return <div className={`post-nav__${rel}`}>
      <a href={item.href} rel={rel}>
        <span className="post-nav__label">{caption}</span>
        <span className="post-nav__title">{item.title}</span>
      </a>
    </div>;
  }
  const before = link(prev, 'prev', messages.previousArticle);
  const after = link(next, 'next', messages.nextArticle);
  if (!before && !after) return null;
  return <nav className="post-nav" aria-label={label ?? messages.adjacentArticles}>{before}{after}</nav>;
}

function position(template: string, locale: string, current: number, total: number) {
  return template.replace('{current}', current.toLocaleString([locale, 'ru']))
    .replace('{total}', total.toLocaleString([locale, 'ru']));
}

export interface SeriesNavigationProps {
  title: string;
  href: string;
  /** В порядке чтения, не по дате. Нумерация с единицы. */
  parts: readonly ArticleLink[];
  current: number;
}

export function SeriesNavigation({ title, href, parts, current }: SeriesNavigationProps) {
  const { messages, locale } = useLocale();
  if (!Number.isInteger(current) || current < 1 || current > parts.length) return null;
  return <nav className="series-nav" aria-label={`${messages.series}: ${title}`}>
    <div className="series-nav__header">
      {href.trim() ? <a href={href}>{messages.series}: {title}</a> : <strong>{title}</strong>}
      <span>{position(messages.partPosition, locale, current, parts.length)}</span>
    </div>
    <ol>{parts.map((part, i) => <li key={i}>
      {i + 1 === current ? <span aria-current="page">{part.title}</span>
        : part.href.trim() && part.title.trim() ? <a href={part.href}>{part.title}</a> : part.title}
    </li>)}</ol>
  </nav>;
}

export interface PaginationProps {
  current: number;
  total: number;
  /** Готовые адреса с запросом и фильтрами, если они есть. */
  prev?: string;
  next?: string;
  label?: string;
}

export function Pagination({ current, total, prev, next, label }: PaginationProps) {
  const { messages, locale } = useLocale();
  if (!Number.isInteger(current) || !Number.isInteger(total) || current < 1 || current > total) return null;
  return <nav className="pagination" aria-label={label ?? messages.pagination}>
    {current > 1 && prev?.trim() && <a className="pagination__prev" href={prev} rel="prev">{messages.previousPage}</a>}
    <span className="pagination__pos" aria-current="page">{position(messages.pagePosition, locale, current, total)}</span>
    {current < total && next?.trim() && <a className="pagination__next" href={next} rel="next">{messages.nextPage}</a>}
  </nav>;
}

export type SearchTriggerProps = { label?: string } & (
  | { href: string; dialogId?: never }
  | { dialogId: string; href?: never }
);

export function SearchTrigger({ href, dialogId, label }: SearchTriggerProps) {
  const { messages } = useLocale();
  const text = label?.trim() || messages.search;
  if (href?.trim()) return <a className="search-trigger" href={href}>{text}</a>;
  if (!dialogId?.trim()) return null;
  return <button type="button" className="search-trigger" aria-haspopup="dialog" aria-controls={dialogId}
    onClick={({ currentTarget }) => {
      const dialog = currentTarget.ownerDocument.getElementById(dialogId);
      if (dialog?.tagName !== 'DIALOG') return;
      // Safari не всегда фокусирует кнопку по клику. При закрытии dialog вернёт фокус сам.
      currentTarget.focus({ preventScroll: true });
      (dialog as HTMLDialogElement).showModal();
    }}>{text}</button>;
}
