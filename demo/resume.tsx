import { useState } from 'react';
import { createPortal } from 'react-dom';
import { PageHeader, Prose, SectionTitle, Sheet } from '../src/index';

// Отдельный документ: в печать не попадут соседняя тема, каталог и остальные примеры.
const paper = `<!doctype html><html lang="ru" data-theme="light"><head>
  <title>Анна Орлова · резюме</title><link rel="stylesheet" href="../dist/styles/index.css">
</head><body></body></html>`;

type Anchor = (key: string) => string;

function ResumeContent({ id, href }: { id?: Anchor; href?: Anchor }) {
  return <>
    <PageHeader id={id?.('profile')} title="Анна Орлова" lede="Инженер по надёжности · anna@example.org">
      {href && <a href={href('experience')}>К опыту работы</a>}
    </PageHeader>
    <SectionTitle id={id?.('experience')} tabIndex={-1}>Опыт работы</SectionTitle>
    <Prose>
      <p>С 2022 года отвечаю за инфраструктуру и дежурства команды API.</p>
      <table>
        <thead><tr><th scope="col">Период</th><th scope="col">Результат</th></tr></thead>
        <tbody>
          <tr><th scope="row">2024–2026</th><td>Настроила оповещения о расходе бюджета ошибок.</td></tr>
          <tr><th scope="row">2022–2023</th><td>Собрала инструкции по откату релизов для дежурных.</td></tr>
        </tbody>
      </table>
      {href && <p><a href={href('resume-print')}>К печатной версии</a></p>}
    </Prose>
  </>;
}

export function Resume({ id, href }: { id: Anchor; href: Anchor }) {
  const [body, setBody] = useState<HTMLElement | null>(null);
  return <>
    <ResumeContent id={id} href={href} />
    <div id={id('resume-print')} className="demo-modes demo-print">
      <button type="button" disabled={!body} onClick={() => body?.ownerDocument.defaultView?.print()}>Распечатать резюме</button>
      <span>А4 · 210 × 297 мм</span>
    </div>
    <div className="demo-paper" role="region" aria-label="Предпросмотр резюме" tabIndex={0}>
      <iframe title="Резюме на A4" srcDoc={paper} onLoad={event => setBody(event.currentTarget.contentDocument!.body)} />
      {body && createPortal(<Sheet><ResumeContent /></Sheet>, body)}
    </div>
  </>;
}
