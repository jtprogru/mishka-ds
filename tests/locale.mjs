import { createElement as h, useState } from 'react';
import {
  Breadcrumbs, Callout, CodeBlock, LocaleProvider, PostCard, ProjectCard, RefreshBanner,
  SiteHeader, Tag, ThemeProvider,
} from '../dist/index.js';

// Один и тот же компонент на сервере и в браузере. Переключение сохраняет состояние копирования.
export function LocaleSample() {
  const [locale, setLocale] = useState('en-GB');
  return h(ThemeProvider, null,
    h(LocaleProvider, { locale, id: 'outer', messages: { en: { updated: 'Revised' }, 'en-GB': { updated: 'Last revised' } } },
      h(SiteHeader, { title: 'SRE', nav: [{ label: 'API', href: '#api' }] }),
      h('button', { onClick: () => setLocale('ru') }, 'RU'),
      h(Breadcrumbs, { items: [{ label: 'API' }] }),
      h(RefreshBanner, null, 'API'),
      h(CodeBlock, { lang: 'bash', code: 'echo test', highlight: () => null }),
      h(Callout, { type: 'warn' }, 'API'),
      h(PostCard, { title: 'API', href: '#api', pinned: true, date: new Date('2026-03-14T23:00:00Z') }),
      h(ProjectCard, { name: h('em', null, 'DB'), href: '#db', featured: true, status: 'maintenance', lang: 'Go' }),
      h(Tag, { variant: 'cloud', href: '#api', count: 21 }, 'API'),
      h(LocaleProvider, { locale: 'en', id: 'inner' }, h(RefreshBanner, null, 'DB'))));
}
