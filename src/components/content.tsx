import {
  Fragment,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { Icon, type IconName } from './Icon';
import { useLocale } from './LocaleProvider';

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ');

/* ============================ Callout ============================ */

export type CalloutType = 'note' | 'tip' | 'important' | 'warn' | 'danger';

/** Иконки соответствуют data/callouts.yaml темы. */
const calloutIcons: Record<CalloutType, IconName> = {
  note: 'info', tip: 'lightbulb', important: 'zap', warn: 'alert-triangle', danger: 'alert-octagon',
};

export interface CalloutProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /**
   * note — нейтральная информация, tip — совет, important — не пропустить,
   * warn — осторожно, danger — можно сломать прод.
   */
  type?: CalloutType;
  title?: ReactNode;
  children?: ReactNode;
}

/**
 * Врезка с семантическим цветом и иконкой.
 *
 * Без заголовка доступное имя берётся из словаря по типу. Свой перевод — aria-label.
 */
export function Callout({ type = 'note', title, className, children, ...rest }: CalloutProps) {
  const { messages } = useLocale(rest.lang);
  return (
    <aside
      className={cx('callout', `callout--${type}`, className)}
      role="note"
      aria-label={title ? undefined : messages[type]}
      {...rest}
    >
      <div className="callout__icon" aria-hidden="true">
        <Icon name={calloutIcons[type]} size={20} />
      </div>
      <div className="callout__body">
        {title ? <p className="callout__title">{title}</p> : null}
        <div className="callout__content">{children}</div>
      </div>
    </aside>
  );
}

/* ============================ Код ============================ */

/** Подсветка: исходник и язык на входе, готовый HTML или null на выходе. */
export type Highlighter = (code: string, lang?: string) => string | null;

/* highlight.js не импортируется статически: он опциональная зависимость, и
   жёсткий импорт сделал бы её обязательной для всех потребителей. Объект
   принимается снаружи — из пропа, из глобали или из ленивой загрузки. */
function runHljs(hljs: unknown, code: string, lang?: string): string | null {
  const h = hljs as
    | {
        getLanguage?: (l: string) => unknown;
        highlight?: (c: string, o: { language: string }) => { value: string };
        highlightAuto?: (c: string) => { value: string };
      }
    | undefined;
  if (!h) return null;
  try {
    if (lang && h.getLanguage?.(lang) && h.highlight) {
      return h.highlight(code, { language: lang }).value;
    }
    return h.highlightAuto?.(code)?.value ?? null;
  } catch {
    return null; // сломанная грамматика не должна ронять страницу
  }
}

export type CodeKind = 'command' | 'file' | 'output';

// highlight.js выдаёт экранированный текст и вложенные span. На границе строки
// закрываем и заново открываем активные классы. Для другой разметки оставляем исходник.
function highlightedRows(html: string, code: string) {
  const stack: string[] = [];
  const rows: string[] = [];
  let row = '', text = '';
  const tokens = html.replace(/\r\n?/g, '\n').matchAll(/<span class=(?:"[\w -]+"|'[\w -]+')>|<\/span>|<|\n|[^<\n]+/g);
  for (const [token] of tokens) {
    if (token === '\n') {
      rows.push(row + '</span>'.repeat(stack.length) + '\n');
      row = stack.join('');
      text += '\n';
      continue;
    }
    if (token === '<') return null;
    if (token === '</span>') {
      if (!stack.pop()) return null;
    } else if (token.startsWith('<span')) stack.push(token);
    else text += token;
    row += token;
  }
  const decoded = text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#(?:x27|39);/g, "'").replace(/&amp;/g, '&');
  if (stack.length || decoded !== code) return null;
  if (code && !code.endsWith('\n')) rows.push(row);
  return rows;
}

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Исходный текст. */
  code: string;
  /** Подпись над кодом, она же язык для подсветки. */
  lang?: string;
  /** Имя файла или путь для чтения и печати. Не входит в копируемый текст. */
  filename?: string;
  /** Назначение не задаёт язык подсветки. */
  kind?: CodeKind;
  /** Показать переключатель переноса с этим начальным состоянием. */
  wrap?: boolean;
  lineNumbers?: boolean;
  /** Номера с единицы и включительные диапазоны, например [2, [4, 6]]. */
  highlightLines?: readonly (number | readonly [number, number])[];
  /** По умолчанию выключена у результата. Требует secure context (https/localhost). */
  copyable?: boolean;
  copyLabel?: string;
  /**
   * Своя подсветка. Синхронная, поэтому работает и при серверном рендере —
   * в отличие от ленивой загрузки, которая доступна только в браузере.
   */
  highlight?: Highlighter;
}

/**
 * Блок кода с ярлыком языка, копированием и подсветкой синтаксиса.
 *
 * Подсветка ищется в трёх местах, в порядке убывания надёжности: проп
 * `highlight`, глобальный `hljs` (если подключён тегом script), ленивая
 * загрузка `highlight.js/lib/common`. Не нашлось ничего — блок рендерит
 * простой текст, и это рабочее состояние, а не ошибка.
 *
 * Цвета берутся из токенов `--syn-*` через `code.css`.
 */
export function CodeBlock({
  code,
  lang,
  filename,
  kind,
  wrap,
  lineNumbers,
  highlightLines,
  copyable = kind !== 'output',
  copyLabel,
  highlight,
  className,
  ...rest
}: CodeBlockProps) {
  const { messages } = useLocale();
  const [copyState, setCopyState] = useState<'idle' | 'pending' | 'done' | 'error'>('idle');
  const pending = copyState === 'pending';
  const done = copyState === 'done';
  const [lazyHljs, setLazyHljs] = useState<unknown>(null);

  const globalHljs = (globalThis as { hljs?: unknown }).hljs;

  const html = useMemo(() => {
    if (highlight) return highlight(code, lang);
    return runHljs(globalHljs ?? lazyHljs, code, lang);
  }, [highlight, code, lang, globalHljs, lazyHljs]);

  useEffect(() => {
    if (highlight || globalHljs || lazyHljs) return;
    let cancelled = false;
    import('highlight.js/lib/common')
      .then((m) => {
        if (!cancelled) setLazyHljs((m as { default?: unknown }).default ?? m);
      })
      .catch(() => {
        /* пакет не установлен — остаётся простой текст */
      });
    return () => {
      cancelled = true;
    };
  }, [highlight, globalHljs, lazyHljs]);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setCopyState('idle'), 1600);
    return () => clearTimeout(timer);
  }, [done]);

  async function copy() {
    if (pending) return;
    setCopyState('pending');
    try {
      await navigator.clipboard.writeText(code);
      setCopyState('done');
    } catch {
      setCopyState('error');
    }
  }

  const lines = useMemo(() => {
    if (!lineNumbers && !highlightLines?.length) return null;
    const source = code.replace(/\r\n?/g, '\n');
    const rows = html ? highlightedRows(html, source) : null;
    return source.split(/(?<=\n)/).map((line, i) => {
      const n = i + 1;
      const selected = highlightLines?.some(range => {
        if (typeof range === 'number') return n === range;
        const [start, end] = range;
        return Number.isInteger(start) && Number.isInteger(end) && start >= 1 && start <= n && n <= end;
      });
      const Row = selected ? 'mark' : 'span';
      const markup = rows?.[i];
      return <Row className="codeblock__line" key={n}>
        <span className="codeblock__gutter" aria-hidden="true" data-number={lineNumbers ? n : undefined} />
        {markup ? <span dangerouslySetInnerHTML={{ __html: markup }} /> : <span>{line}</span>}
      </Row>;
    });
  }, [code, html, lineNumbers, highlightLines]);

  const language = cx('hljs', lang && `language-${lang}`);
  return (
    <div className={cx('codeblock', kind && `codeblock--${kind}`, className)} {...rest}>
      {(kind || lang || filename || wrap !== undefined || copyable) && (
        <div className="codeblock__toolbar">
          {kind && <span className="codeblock__kind">{messages[kind]}</span>}
          {lang && <span className="codeblock__lang">{lang}</span>}
          {filename && <span className="codeblock__filename">{filename}</span>}
          {wrap !== undefined && <label className="codeblock__wrap">
            <input type="checkbox" defaultChecked={wrap} />{messages.wrapLines}
          </label>}
          {copyable && (
            <button
              type="button"
              className={cx('codeblock__copy', done && 'is-done')}
              onClick={copy}
              aria-label={copyLabel ?? messages.copy}
              aria-disabled={pending}
            >
              <Icon name={done ? 'check' : 'copy'} size={16} />
            </button>
          )}
        </div>
      )}
      {copyable && (
        <span className="codeblock__status" role="status">
          {pending && <span className="sr-only">{messages.copyPending}</span>}
          {done && <span className="sr-only">{messages.copyDone}</span>}
          {copyState === 'error' && messages.copyError}
        </span>
      )}
      <pre>
        {html && !lines ? <code className={language} dangerouslySetInnerHTML={{ __html: html }} /> :
          <code className={cx(language, lines && 'codeblock__lines')}>{lines ?? code}</code>}
      </pre>
    </div>
  );
}

export interface InlineCodeProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
}

/** Инлайн-код внутри прозы. */
export function InlineCode({ className, children, ...rest }: InlineCodeProps) {
  return (
    <code className={className} {...rest}>
      {children}
    </code>
  );
}

export interface KbdProps extends HTMLAttributes<HTMLSpanElement> {
  /** Комбинация: ['Cmd', 'Shift', 'P'] либо строка 'Cmd+Shift+P'. */
  keys: string[] | string;
  separator?: string;
}

/** Клавиши и их комбинации. */
export function Kbd({ keys, separator = '+', className, ...rest }: KbdProps) {
  const parts = (typeof keys === 'string' ? keys.split('+') : keys).map((k) => k.trim());
  return (
    <span className={cx('kbd-combo', className)} {...rest}>
      {parts.map((key, i) => (
        <Fragment key={`${key}-${i}`}>
          {i > 0 ? <span className="kbd-combo__sep">{separator}</span> : null}
          <kbd>{key}</kbd>
        </Fragment>
      ))}
    </span>
  );
}

/* ============================ Раскрывашка ============================ */

export interface CollapseProps extends HTMLAttributes<HTMLDetailsElement> {
  summary: ReactNode;
  defaultOpen?: boolean;
  children?: ReactNode;
}

/** Свёрнутый блок: длинный вывод команды, необязательное отступление. */
export function Collapse({ summary, defaultOpen = false, className, children, ...rest }: CollapseProps) {
  return (
    <details className={cx('collapse', className)} open={defaultOpen} {...rest}>
      <summary className="collapse__summary">{summary}</summary>
      <div className="collapse__content">{children}</div>
    </details>
  );
}

/* ============================ Цитаты ============================ */

export interface QuoteProps extends HTMLAttributes<HTMLQuoteElement> {
  children?: ReactNode;
  /** Источник цитаты — выводится под текстом. */
  cite?: ReactNode;
}

/** Обычная цитата. */
export function Quote({ cite, className, children, ...rest }: QuoteProps) {
  return (
    <blockquote className={cx('quote', className)} {...rest}>
      {children}
      {cite ? <footer className="quote__cite">{cite}</footer> : null}
    </blockquote>
  );
}

export interface ThinPlaceProps extends HTMLAttributes<HTMLElement> {
  author?: ReactNode;
  children?: ReactNode;
}

/**
 * «Тонкое место» — крупная цитата с открывающей кавычкой и воздухом вокруг.
 * Смысловая пауза в эссе, не украшение: одна на текст, максимум две.
 *
 * Отличается от Quote весом, а не цветом: Quote — короткая ссылка на чужие
 * слова в потоке, ThinPlace — остановка. Тире перед автором ставит CSS.
 */
export function ThinPlace({ author, className, children, ...rest }: ThinPlaceProps) {
  return (
    <figure className={cx('thin-place', className)} {...rest}>
      <blockquote className="thin-place__quote">{children}</blockquote>
      {author ? <figcaption className="thin-place__author">{author}</figcaption> : null}
    </figure>
  );
}

/* ============================ Баннеры ============================ */

export interface RefreshBannerProps extends HTMLAttributes<HTMLDivElement> {
  /** Короткая метка слева, например «актуализировано». */
  label?: ReactNode;
  children?: ReactNode;
}

/** Плашка «текст обновлён» над старым материалом. */
export function RefreshBanner({ label, className, children, ...rest }: RefreshBannerProps) {
  const { messages } = useLocale(rest.lang);
  return (
    <div className={cx('refresh-banner', className)} {...rest}>
      <span className="refresh-banner__dot" aria-hidden="true" />
      <span className="refresh-banner__label">{label === undefined ? messages.updated : label}</span>
      <span className="refresh-banner__text">{children}</span>
    </div>
  );
}

export interface CtaCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Цвет Telegram только для декоративной иконки. */
  variant?: 'default' | 'telegram';
  icon?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  actionLabel: ReactNode;
  href: string;
}

/**
 * Карточка призыва к действию: иконка, текст, кнопка-пилюля.
 *
 * Классы исторически называются telegram-cta — шаблон темы завязан на них.
 * Компонент общий: подписка, ссылка на репозиторий, контакт в резюме.
 */
export function CtaCard({ variant, icon, title, text, actionLabel, href, className, ...rest }: CtaCardProps) {
  return (
    <div className={cx('telegram-cta', variant === 'telegram' && 'telegram-cta--branded', className)} {...rest}>
      {icon ? (
        <div className="telegram-cta__icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <div className="telegram-cta__body">
        <p className="telegram-cta__title">{title}</p>
        {text ? <p className="telegram-cta__text">{text}</p> : null}
      </div>
      <a className="telegram-cta__link" href={href}>
        {actionLabel}
      </a>
    </div>
  );
}
