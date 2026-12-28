import { PostCard } from '@jtprogru/mishka-ds';

const post = {
  title: 'Как дежурный отличает всплеск ошибок от исчерпания бюджета за месяц',
  href: '#article', date: '14 марта 2026', readingTime: '9 минут',
  excerpt: 'Сравниваем долю ошибок за час с допустимой по SLO. Разбираем, что показывает число 14,4× и какие ещё данные нужны, чтобы оценить остаток бюджета.',
};

export const Formats = () => (
  <div className="post-list">
    <PostCard {...post} variant="featured" />
    <PostCard {...post} pinned excerptLines={2} />
    <PostCard {...post} variant="compact" headingAs="h3" />
  </div>
);

export const Default = () => (
  <PostCard
    title="Burn-rate — что тут не так"
    href="#"
    date="14 марта 2026 · 9 минут"
    excerpt="Скорость сгорания бюджета ошибок — не скорость. Разбираем размерность и почему 14.4× это не «в 14 раз быстрее»."
    categories={[{ label: 'SRE', href: '#', color: 'var(--chart-1)' }]}
  />
);

export const Pinned = () => (
  <PostCard
    pinned
    title="Зрелость DIS без религии"
    href="#"
    date="2 февраля 2026 · 12 минут"
    excerpt="Модель зрелости полезна ровно до того момента, когда её начинают защищать вместо того, чтобы применять."
    categories={[
      { label: 'DevOps', href: '#', color: 'var(--chart-2)' },
      { label: 'Процессы', href: '#', color: 'var(--chart-1)' },
    ]}
  />
);

export const CategoryLinks = () => (
  <PostCard
    title="Кто дежурит в выходные"
    href="#post"
    categories={[
      { label: 'Дежурства', href: '#on-call' },
      { label: 'SRE', href: '#sre', color: 'var(--chart-1)' },
      { label: 'Команда', href: '#team', color: 'invalid' },
    ]}
  />
);

export const WithoutExcerpt = () => (
  <PostCard title="IndexNow за один вечер" href="#" date="11 декабря 2025 · 6 минут" />
);
