import { createContext, useContext, useMemo, type HTMLAttributes } from 'react';
import ru from '../messages/ru.json';
import en from '../messages/en.json';

const defaults = { ...ru };
export type Messages = Omit<typeof defaults, 'posts'> & {
  posts: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
};
export interface LocaleValue {
  locale: string;
  messages: Readonly<Messages>;
}

type Catalog = Record<string, Partial<Messages>>;
export interface LocaleProviderProps extends HTMLAttributes<HTMLDivElement> {
  /** Тег BCP 47. По умолчанию наследуется, без провайдера — ru. */
  locale?: string;
  /** Дополнения по языку или региону, например { en: { menu: 'Sections' } }. */
  messages?: Catalog;
}

const builtins: Catalog = { ru, en };
const Context = createContext<{ value: LocaleValue; catalog: Catalog }>({
  value: { locale: 'ru', messages: defaults }, catalog: {},
});

function parseLocale(name: string) {
  try {
    return new Intl.Locale(name);
  } catch {
    return null;
  }
}

function resolve(requested: string, catalog: Catalog): LocaleValue {
  const tag = parseLocale(requested);
  if (!tag || (!builtins[tag.language] && !catalog[tag.language] && !catalog[tag.baseName])) {
    return { locale: 'ru', messages: { ...ru, ...catalog.ru } };
  }
  const { language, baseName } = tag;
  return {
    locale: tag.toString(),
    messages: { ...ru, ...builtins[language], ...builtins[baseName], ...catalog[language], ...catalog[baseName] },
  };
}

export function LocaleProvider({ locale, messages, lang, children, ...rest }: LocaleProviderProps) {
  const parent = useContext(Context);
  const context = useMemo(() => {
    const catalog = { ...parent.catalog };
    for (const [key, overrides] of Object.entries(messages ?? {})) {
      const name = parseLocale(key)?.baseName;
      if (name) catalog[name] = { ...catalog[name], ...overrides };
    }
    return { value: resolve(locale ?? lang ?? parent.value.locale, catalog), catalog };
  }, [parent, locale, lang, messages]);
  return (
    <Context.Provider value={context}>
      <div lang={lang ?? context.value.locale} {...rest}>{children}</div>
    </Context.Provider>
  );
}

export function useLocale(lang?: string): LocaleValue {
  const { value, catalog } = useContext(Context);
  return lang && lang !== value.locale ? resolve(lang, catalog) : value;
}

// Короткие штатные метки не разрываем из-за округления ширины в WebKit.
export function isBuiltinLabel(key: keyof Messages, text: string) {
  return text === ru[key] || text === en[key];
}
