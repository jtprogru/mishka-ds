import { useId, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { isBuiltinLabel, useLocale } from './LocaleProvider';
import { Icon } from './Icon';

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ');

/* ============================ Пилюли ============================ */

export interface TagProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * default — тег на карточке, category — рубрика с маркером,
   * cloud — крупная пилюля для облака тегов со счётчиком.
   */
  variant?: 'default' | 'category' | 'cloud';
  /** Цвет маркера категории. Уходит в --tag-bg, как в шаблонах Hugo. */
  color?: string;
  /** Счётчик — только для варианта cloud. */
  count?: number;
  children?: ReactNode;
}

export function Tag({ variant = 'default', color, count, className, style, children, ...rest }: TagProps) {
  const { locale, messages } = useLocale(rest.lang);
  const isCategory = variant === 'category' || (variant === 'cloud' && color !== undefined);
  let counter;
  if (variant === 'cloud' && count !== undefined) {
    const number = new Intl.NumberFormat([locale, 'ru']).format(count);
    const form = new Intl.PluralRules([locale, 'ru']).select(count);
    counter = <>
      <span className="tag__count" aria-hidden="true">{number}</span>
      <span className="sr-only">{(messages.posts[form] ?? messages.posts.other).replace('{count}', number)}</span>
    </>;
  }
  return (
    <a
      className={cx('tag', variant === 'cloud' && 'tag--cloud', isCategory && 'tag--cat', className)}
      style={color ? { ...style, ['--tag-bg' as string]: color } : style}
      {...rest}
    >
      {children}
      {counter}
    </a>
  );
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'pinned';
  children?: ReactNode;
}

/** Маленький маркер: закреплённый пост, счётчик, статус. */
export function Badge({ variant = 'default', className, children, ...rest }: BadgeProps) {
  const { messages } = useLocale(rest.lang);
  return (
    <span className={cx('badge', variant === 'pinned' && 'badge--pinned', className)} {...rest}>
      {variant === 'pinned' && <Icon name="star" size={16} />}
      {children ?? (variant === 'pinned' ? messages.pinned : null)}
    </span>
  );
}

/* ============================ Карточка поста ============================ */

export type PostCardVariant = 'featured' | 'standard' | 'compact';

export interface PostCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  variant?: PostCardVariant;
  headingAs?: 'h2' | 'h3' | 'h4';
  title: ReactNode;
  href: string;
  /** Date форматируется по локали в UTC, готовый ReactNode выводится как есть. */
  date?: ReactNode | Date;
  readingTime?: ReactNode;
  excerpt?: ReactNode;
  /** Ограничение в строках. По умолчанию анонс целиком, в архиве — без анонса. */
  excerptLines?: number;
  cover?: { src: string; alt?: string };
  categories?: Array<{ label: ReactNode; href: string; color?: string }>;
  /** Закрепление не зависит от формата карточки. */
  pinned?: boolean;
  pinnedLabel?: string;
}

/**
 * Карточка поста для списков. Кликается целиком: ссылка заголовка растянута
 * на всю карточку, вложенные ссылки категорий лежат поверх неё.
 */
export function PostCard({
  variant = 'standard',
  headingAs: Heading = 'h2',
  title,
  href,
  date,
  readingTime,
  excerpt,
  excerptLines,
  cover,
  categories,
  pinned = false,
  pinnedLabel,
  className,
  ...rest
}: PostCardProps) {
  const { locale, messages } = useLocale(rest.lang);
  const badge = pinned && <Badge variant="pinned">{pinnedLabel?.trim() || messages.pinned}</Badge>;
  const displayDate = date instanceof Date
    ? new Intl.DateTimeFormat([locale, 'ru'], { dateStyle: 'long', timeZone: 'UTC' }).format(date)
    : date;
  const meta = (displayDate != null || readingTime != null) ? (
    <span className={variant === 'compact' ? 'lp-card__date' : 'post-card__meta'}>
      {displayDate}{displayDate != null && readingTime != null ? ' · ' : null}{readingTime}
    </span>
  ) : null;
  const tags = categories?.length ? (
    <ul className="post-card__cats">
      {categories.map((cat, i) => (
        <li key={i}><Tag variant="category" href={cat.href} color={cat.color}>{cat.label}</Tag></li>
      ))}
    </ul>
  ) : null;

  if (variant === 'compact') {
    return (
      <article className={cx('lp-card', 'lp-card--compact', pinned && 'lp-card--pinned', className)} {...rest}>
        {cover && <img className="lp-card__cover" src={cover.src} alt={cover.alt ?? ''} loading="lazy" />}
        <div className="lp-card__meta">
          {badge}
          <Heading className="lp-card__title"><a className="lp-card__link" href={href}>{title}</a></Heading>
          {meta}
          {tags}
        </div>
      </article>
    );
  }

  const clamp = excerptLines !== undefined && Number.isInteger(excerptLines) && excerptLines > 0;
  return (
    <article className={cx('post-card', variant === 'featured' && 'post-card--featured', pinned && 'post-card--pinned', className)} {...rest}>
      {cover ? (
        <a className="post-card__cover-wrap" href={href} tabIndex={-1} aria-hidden="true">
          <img className="post-card__cover" src={cover.src} alt={cover.alt ?? ''} loading="lazy" />
        </a>
      ) : null}
      <div className="post-card__body">
        {badge}
        <Heading className="post-card__title"><a href={href}>{title}</a></Heading>
        {meta}
        {excerpt ? (
          <p className={cx('post-card__excerpt', clamp && 'post-card__excerpt--limited')}
            style={clamp ? { ['--post-excerpt-lines' as string]: excerptLines } : undefined}>{excerpt}</p>
        ) : null}
        {tags}
      </div>
    </article>
  );
}

/* ============================ Карточка проекта ============================ */

export type ProjectStatus = 'featured' | 'maintenance' | 'archived' | 'active';

export interface ProjectCardProps extends Omit<HTMLAttributes<HTMLElement>, 'lang'> {
  name: ReactNode;
  href: string;
  /** Ссылка на другой сайт. Добавляет стрелку, не меняет target. */
  external?: boolean;
  description?: ReactNode;
  /** Язык или стек — техническая подпись рядом с именем. */
  lang?: ReactNode;
  /** Рекомендация не меняет этап жизни проекта. */
  featured?: boolean;
  /** Без статуса метки нет. Старый featured равнозначен отдельной рекомендации. */
  status?: ProjectStatus;
  /** Своя подпись статуса, в том числе для active и прежнего featured. */
  statusLabel?: ReactNode;
}

/** Карточка проекта: имя моноширинным, описание, язык, статус. */
export function ProjectCard({
  name,
  href,
  external,
  description,
  lang,
  featured = false,
  status,
  statusLabel,
  className,
  ...rest
}: ProjectCardProps) {
  const { messages } = useLocale();
  const nameId = useId();
  const recommended = featured || status === 'featured';
  const state = status ?? (statusLabel != null ? 'active' : undefined);
  function badge(key: ProjectStatus, label?: ReactNode) {
    return (
      <span className={cx(
        'proj-card__badge', `proj-card__badge--${key}`,
        label == null && isBuiltinLabel(key, messages[key]) && 'proj-card__badge--default',
      )}>
        {label ?? messages[key]}
      </span>
    );
  }
  return (
    <article
      className={cx(
        'proj-card',
        recommended && 'proj-card--featured',
        status === 'archived' && 'proj-card--archived',
        className,
      )}
      {...rest}
    >
      <div className="proj-card__head">
        <h3 className="proj-card__name" id={nameId}>
          <span>{name}</span>
          {external && <Icon className="proj-card__external" name="arrow-right" size={16} />}
        </h3>
        {lang ? <span className="proj-card__lang">{lang}</span> : null}
      </div>
      {description ? <p className="proj-card__desc">{description}</p> : null}
      {recommended || state ? (
        <div className="proj-card__foot">
          {recommended && state !== 'featured' && badge('featured')}
          {state && badge(state, statusLabel)}
        </div>
      ) : null}
      <a className="proj-card__link" href={href} rel={external ? 'external' : undefined} aria-labelledby={nameId} />
    </article>
  );
}

/* ============================ Компактная карточка ============================ */

export interface CompactCardProps extends Omit<PostCardProps, 'variant' | 'date' | 'excerpt' | 'excerptLines'> {
  meta?: ReactNode;
}

/** Прежний API «свежего»: meta вместо date и заголовок h3. */
export function CompactCard({ meta, headingAs = 'h3', ...rest }: CompactCardProps) {
  return <PostCard {...rest} variant="compact" headingAs={headingAs} date={meta} />;
}
