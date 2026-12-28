import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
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
  const isCategory = variant === 'category' || (variant === 'cloud' && color !== undefined);
  return (
    <a
      className={cx('tag', variant === 'cloud' && 'tag--cloud', isCategory && 'tag--cat', className)}
      style={color ? { ...style, ['--tag-bg' as string]: color } : style}
      {...rest}
    >
      {children}
      {variant === 'cloud' && count !== undefined ? <span className="tag__count">{count}</span> : null}
    </a>
  );
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'pinned';
  children?: ReactNode;
}

/** Маленький маркер: закреплённый пост, счётчик, статус. */
export function Badge({ variant = 'default', className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx('badge', variant === 'pinned' && 'badge--pinned', className)} {...rest}>
      {variant === 'pinned' && <Icon name="star" size={16} />}
      {children ?? (variant === 'pinned' ? 'Закреплено' : null)}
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
  /** Готовая к показу строка даты. Формат — забота вызывающего кода. */
  date?: ReactNode;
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
  const badge = pinned && <Badge variant="pinned">{pinnedLabel?.trim() || undefined}</Badge>;
  const meta = (date || readingTime) ? (
    <span className={variant === 'compact' ? 'lp-card__date' : 'post-card__meta'}>
      {date}{date && readingTime ? ' · ' : null}{readingTime}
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

const statusLabels: Record<Exclude<ProjectStatus, 'active'>, string> = {
  featured: 'featured',
  maintenance: 'maintenance',
  archived: 'archived',
};

export interface ProjectCardProps extends Omit<HTMLAttributes<HTMLElement>, 'lang'> {
  name: ReactNode;
  href: string;
  description?: ReactNode;
  /** Язык или стек — техническая подпись рядом с именем. */
  lang?: ReactNode;
  status?: ProjectStatus;
  /** Своя подпись статуса вместо стандартной. */
  statusLabel?: ReactNode;
}

/** Карточка проекта: имя моноширинным, описание, язык, статус. */
export function ProjectCard({
  name,
  href,
  description,
  lang,
  status = 'active',
  statusLabel,
  className,
  ...rest
}: ProjectCardProps) {
  const decorated = status !== 'active';
  return (
    <article
      className={cx(
        'proj-card',
        status === 'featured' && 'proj-card--featured',
        status === 'archived' && 'proj-card--archived',
        className,
      )}
      {...rest}
    >
      <div className="proj-card__head">
        <h3 className="proj-card__name">{name}</h3>
        {lang ? <span className="proj-card__lang">{lang}</span> : null}
      </div>
      {description ? <p className="proj-card__desc">{description}</p> : null}
      {decorated ? (
        <div className="proj-card__foot">
          <span className={cx(
            'proj-card__badge',
            `proj-card__badge--${status}`,
            statusLabel == null && 'proj-card__badge--default',
          )}>
            {statusLabel ?? statusLabels[status]}
          </span>
        </div>
      ) : null}
      <a className="proj-card__link" href={href} aria-label={typeof name === 'string' ? name : undefined} />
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
