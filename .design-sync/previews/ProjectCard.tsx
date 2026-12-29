import { Grid, ProjectCard } from '@jtprogru/mishka-ds';

export const Featured = () => (
  <ProjectCard
    name="srekit"
    href="https://github.com/jtprogru/srekit"
    external
    lang="Go"
    featured
    status="active"
    description="Генерирует шаблоны постмортемов, инструкций для дежурных и SLO."
  />
);

export const Statuses = () => (
  <Grid>
    <ProjectCard name="hostsctl" href="#" lang="Rust" status="active" description="Управление /etc/hosts из терминала." />
    <ProjectCard name="incident-notification-gateway" href="#" lang="TypeScript" featured status="maintenance" statusLabel="Только исправления ошибок" description="Отправляет уведомления дежурному." />
    <ProjectCard name="legacy-handbook" href="#" status="archived" description="Инструкции для старой версии сервиса." />
  </Grid>
);
