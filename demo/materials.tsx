import { ArticleNavigation, CompactCard, Pagination, SearchTrigger, SeriesNavigation } from '../src/index';

// Порядок чтения задаёт автор. В архиве вводная заметка опубликована второй.
const parts = [
  { title: 'Какие уведомления нужны дежурному', date: '2026-04-17',
    text: 'Если до утра ничего делать не нужно, отправь письмо. Для звонка ночью нужны два ответа: что сломалось у пользователя и что дежурный может сделать прямо сейчас.' },
  { title: 'Как группировать уведомления, когда из-за одного отказа базы сработали сорок алертов', date: '2026-03-10',
    text: 'Собери события по кластеру и типу отказа. Оставь в сообщении число затронутых сервисов и ссылку на полный список. Сорок звонков не помогут быстрее переключить базу.' },
  { title: 'Как проверить доставку уведомления после смены дежурного', date: '2026-05-21',
    text: 'Отправь тестовое событие по тому же маршруту, что и боевой алерт. Сверь получателя с расписанием и дождись подтверждения. Успешный ответ шлюза ещё не значит, что телефон зазвонил.' },
];

export function Materials({ id }: { id: (key: string) => string }) {
  const params = new URLSearchParams(location.search);
  const query = params.get('q') ?? 'уведомления';
  const results = id('results');
  const dialog = id('material-search');
  const url = (target: string, key?: 'page' | 'part', value?: number) => {
    const link = new URL(location.href);
    link.searchParams.delete('part');
    if (target === 'results') link.searchParams.set('q', query);
    if (key && value) link.searchParams.set(key, String(value));
    link.hash = id(target);
    return link.href;
  };
  const series = parts.map((part, i) => ({ ...part, href: url('reader', 'part', i + 1) }));
  const archive = [...series].sort((a, b) => b.date.localeCompare(a.date));
  const article = series[Number(params.get('part')) - 1] ?? series[0]!;
  const index = archive.indexOf(article);
  const matches = archive.filter(item => item.title.toLowerCase().includes(query.trim().toLowerCase()));
  const requested = Number(params.get('page'));
  const page = matches[requested - 1] ? requested : 1;
  const result = matches[page - 1];
  const card = (item: typeof article) => <CompactCard key={item.href} title={item.title} href={item.href} meta={item.date} headingAs="h4" />;

  return <div className="demo-materials">
    <h3 id={id('material-archive')} tabIndex={-1}>Архив по дате публикации</h3>
    <div className="demo-tags">
      <SearchTrigger href={url('results')} label="К результатам поиска" />
      <SearchTrigger dialogId={dialog} label="Найти в архиве" />
    </div>
    <dialog id={dialog} aria-label="Поиск по архиву" onKeyDown={event => {
      // В Chromium и Firefox первое Escape иначе только очищает заполненный input[type=search].
      if (event.key === 'Escape') {
        event.preventDefault();
        event.currentTarget.close();
      }
    }}>
      <form method="get" action={`${location.pathname}#${results}`}>
        {Array.from(params, ([name, value], i) => !['q', 'page', 'part'].includes(name) &&
          <input key={i} type="hidden" name={name} value={value} />)}
        <label>Слова в заголовке<input type="search" name="q" defaultValue={query} /></label>
        <div className="demo-tags">
          <button type="submit">Найти</button>
          <button type="button" onClick={event => event.currentTarget.closest('dialog')?.close()}>Отмена</button>
        </div>
      </form>
    </dialog>
    {archive.map(card)}
    <h3 id={results} tabIndex={-1}>Результаты поиска{query && `: «${query}»`}</h3>
    {result ? <>
      {card(result)}
      <Pagination current={page} total={matches.length} prev={url('results', 'page', page - 1)} next={url('results', 'page', page + 1)} />
    </> : <p>Совпадений нет. <a href={`#${id('material-archive')}`}>Вернуться в архив</a></p>}
    <h3 id={id('cycle')} tabIndex={-1}>Цикл «Оповещения для дежурных»</h3>
    <ol>{series.map(part => <li key={part.href}><a href={part.href}>{part.title}</a></li>)}</ol>
    <article>
      <h3 id={id('reader')} tabIndex={-1}>{article.title}</h3>
      <time dateTime={article.date}>{article.date}</time>
      <p>{article.text}</p>
      <SeriesNavigation title="Оповещения для дежурных" href={`#${id('cycle')}`} parts={series} current={series.indexOf(article) + 1} />
      <h4>По дате публикации</h4>
      <ArticleNavigation prev={archive[index + 1]} next={archive[index - 1]} />
      <a href={url('results')}>Вернуться к выдаче</a>
    </article>
  </div>;
}
