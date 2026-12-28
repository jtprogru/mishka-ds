import { useState } from 'react';
import { Deck, Slide, SlideTwoCols } from '../src/index';

// Вымышленные данные одного инцидента. Ключи используются и в ссылках на миниатюры.
export const compositions = {
  timeline: 'Timeline · ход событий',
  incident: 'Incident · последствия',
  architecture: 'Architecture · связи',
  'latency-chart': 'Chart · задержка',
  'engineering-comparison': 'Comparison · варианты',
  decision: 'Decision · решение',
  'code-diff': 'CodeDiff · правка',
};

function Architecture() {
  return <svg className="engineering-flow" viewBox="0 0 852 220" role="img"
    aria-label="Клиент обращается к поиску. Поиск читает индекс и при тайм-ауте повторяет чтение ещё дважды.">
    {['Клиент', 'Поиск', 'Индекс'].map((node, i) => <g key={node} transform={`translate(${4 + i * 330} 45)`}>
      <rect width="184" height="84" />
      <text x="92" y="49">{node}</text>
    </g>)}
    <g fill="none" stroke="var(--fg-muted)" strokeWidth="3">
      <path d="M188 87 H334 M518 87 H664" />
      <path d="M426 129 V157 H756 V129" strokeDasharray="9 6" />
      <path d="M320 78 l14 9 -14 9 M650 78 l14 9 -14 9 M747 143 l9 -14 9 14" />
    </g>
    <text x="261" y="70">запрос</text><text x="591" y="70">чтение</text>
    <text x="591" y="196">тайм-аут → ещё 2 попытки</text>
  </svg>;
}

function LatencyChart() {
  const samples = [
    ['09:58', 180], ['10:00', 600], ['10:02', 900],
    ['10:04', 750], ['10:06', 420], ['10:08', 180],
  ] as const;
  const last = samples.at(-1)![1];
  const x = (i: number) => 56 + 124 * i;
  const y = (ms: number) => 226 - ms / 5;
  return <svg className="engineering-chart" viewBox="0 0 852 286" role="img"
    aria-label={`Задержка поиска p95 в миллисекундах, цель не выше 300. ${samples.map(([time, ms]) => `${time} — ${ms}`).join('; ')}`}>
    <path d="M56 26 V226 H676" stroke="var(--border-strong)" fill="none" />
    <text x="8" y="34">мс</text><text x="24" y="232">0</text>
    <path d={`M56 ${y(300)} H676`} stroke="var(--fg-muted)" strokeDasharray="12 8" strokeWidth="4" />
    <text x="700" y={y(300)}>Цель 300</text>
    <polyline points={samples.map(([, ms], i) => `${x(i)},${y(ms)}`).join(' ')} stroke="var(--chart-1)" strokeWidth="4" fill="none" />
    {samples.map(([time, ms], i) => <g key={time} textAnchor="middle">
      <circle cx={x(i)} cy={y(ms)} r="7" fill="var(--chart-1)" />
      <text x={x(i)} y="264">{time}</text>
      {ms > 300 && <text x={x(i)} y={y(ms) - 20}>{ms}</text>}
    </g>)}
    <text x="700" y={y(last) + 10}>p95 · {last}</text>
  </svg>;
}

export function EngineeringSlides({ id }: { id: (key: string) => string }) {
  const [column, setColumn] = useState(false);
  const props = (key: keyof typeof compositions, page: number) => ({
    id: id(key), page, footer: `${compositions[key]} · учебный пример`,
  });
  return <>
    <div className="demo-modes">
      <button type="button" aria-pressed={column} onClick={() => setColumn(!column)}>По одному в ряд</button>
    </div>
    <Deck className="engineering" layout={column ? 'column' : 'storyboard'} inspect>
      <Slide {...props('timeline', 1)}>
        <h2 className="slide__title">От релиза до восстановления — 8 минут</h2>
        <ol className="engineering-timeline">
          <li><strong>10:00–10:02</strong><span>Выкатили новый поиск. Задержка p95 выросла до 900 мс.</span></li>
          <li><strong>10:02–10:05</strong><span>Дежурный начал откат. Вернули клиент без повторов.</span></li>
          <li><strong>10:05–10:08</strong><span>Очередь опустела. Задержка p95 снова ниже 300 мс.</span></li>
        </ol>
      </Slide>
      <SlideTwoCols {...props('incident', 2)} title="Поиск работал, но p95 втрое превысил цель"
        left={<><h3 className="slide__subtitle">Что заметили</h3><p>С 10:00 до 10:08 поиск по базе знаний тормозил. На пике p95 достиг 900 мс при цели 300 мс.</p></>}
        right={<><h3 className="slide__subtitle">Что пострадало</h3><p>За 8 минут 240 запросов завершились тайм-аутом. Уже открытые статьи оставались доступны.</p></>} />
      <Slide {...props('architecture', 3)}>
        <h2 className="slide__title">Один запрос мог трижды попасть в индекс</h2>
        <Architecture />
        <p>Пока индекс разбирал очередь, поиск отправлял ему ту же работу повторно.</p>
      </Slide>
      <Slide {...props('latency-chart', 4)}>
        <h2 className="slide__title">После отката p95 вернулся к 180 мс</h2>
        <LatencyChart />
      </Slide>
      <SlideTwoCols {...props('engineering-comparison', 5)} title="Откат быстрее расширения индекса"
        left={<><h3 className="slide__subtitle">А · Откат клиента</h3><p>Время: 3 минуты.</p><p>Цена: временно теряем новую сортировку.</p><strong>Выбрали А</strong></>}
        right={<><h3 className="slide__subtitle">Б · Ещё одна реплика</h3><p>Время: 20 минут на копирование.</p><p>Цена: повторы продолжают нагружать индекс.</p></>} />
      <Slide {...props('decision', 6)}>
        <h2 className="slide__title">Вернём сортировку без повторов</h2>
        <ul className="slide__list">
          <li><strong>Решение:</strong> оставляем старый клиент до нагрузочной проверки.</li>
          <li><strong>Критерий:</strong> при прежней нагрузке p95 не выше 300 мс в течение 15 минут.</li>
          <li><strong>Если порог превышен:</strong> останавливаем выкладку и сохраняем прежнюю версию.</li>
        </ul>
      </Slide>
      <Slide {...props('code-diff', 7)}>
        <h2 className="slide__title">Оставляем одну попытку чтения индекса</h2>
        <pre className="engineering-diff"><code><del>- index = IndexClient(url, timeout_ms=300, max_retries=2)</del>{'\n'}<ins>+ index = IndexClient(url, timeout_ms=300, max_retries=0)</ins></code></pre>
        <p>Убрали две повторные попытки. Тайм-аут одного чтения оставили прежним.</p>
      </Slide>
    </Deck>
  </>;
}
