import { Grid, ProjectCard } from '@jtprogru/mishka-ds';

export const Featured = () => (
  <ProjectCard
    name="srekit"
    href="#"
    lang="Go"
    featured
    status="maintenance"
    description="CLI для SRE-артефактов: постмортемы, runbook'и, SLO и error budget policy."
  />
);

export const Statuses = () => (
  <Grid>
    <ProjectCard name="hostsctl" href="#" lang="Rust" status="active" description="Управление /etc/hosts из терминала." />
    <ProjectCard name="old-thing" href="#" lang="Python" status="maintenance" statusLabel="Только исправления ошибок" description="Живёт, но новых фич не будет." />
    <ProjectCard name="dead-thing" href="#" lang="Perl" status="archived" description="Закрыт, оставлен для истории." />
  </Grid>
);
