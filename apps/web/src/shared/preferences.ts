import { Schema } from 'effect';

import { LocaleSchema, ThemeSchema, type Locale, type Theme } from './schemas';

/**
 * Locale and theme live in cookies (not localStorage) so the server can render the
 * visitor's language and theme, and the client hydrates with the same values.
 * The inline theme script (`applyTheme`, src/inline-scripts.ts) receives `THEME_COOKIE` as an argument.
 */
export const LOCALE_COOKIE = 'lao_locale';
export const THEME_COOKIE = 'lao_theme';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Theme rendered when the visitor has not chosen one (the client may switch to the system theme). */
export const DEFAULT_THEME: Theme = 'gallery';

/** Theme for visitors whose system prefers a dark color scheme (and who chose none). */
export const DARK_THEME: Theme = 'stage';

/** Browser UI color (`<meta name="theme-color">`) per theme: each theme's `--color-bg`. */
export const THEME_COLOR: Readonly<Record<Theme, string>> = {
  gallery: '#f6f3ee',
  stage: '#11100f',
};

/** Every supported language, in display order. */
export const LOCALES: ReadonlyArray<Locale> = ['es', 'ca', 'en'];

/** The site's main language, served at `/`: María is from Barcelona. */
export const DEFAULT_LOCALE: Locale = 'es';

/**
 * For visitors whose browser prefers none of the supported languages (a German or French
 * browser, say): English. It is also the `hreflang="x-default"` page.
 */
export const INTERNATIONAL_LOCALE: Locale = 'en';

/** URL path of each language's page: Spanish at the root, Catalan under `/ca`, English under `/en`. */
export const LOCALE_PATH: Readonly<Record<Locale, string>> = { es: '/', ca: '/ca', en: '/en' };

/** The language a URL path is the page of, or `undefined` for any other path (a 404). */
export const localeFromPath = (pathname: string): Locale | undefined => {
  const path = pathname.replace(/\/+$/u, '') || '/';
  return LOCALES.find((locale) => LOCALE_PATH[locale] === path);
};

export interface StoredPreferences {
  readonly locale: Locale | undefined;
  readonly theme: Theme | undefined;
}

const cookieValue = (cookieHeader: string, name: string): string | undefined => {
  for (const part of cookieHeader.split(';')) {
    const [rawKey, ...rest] = part.split('=');
    if (rawKey?.trim() === name) return decodeURIComponent(rest.join('=').trim());
  }
  return undefined;
};

const isLocale = Schema.is(LocaleSchema);
const isTheme = Schema.is(ThemeSchema);

/** Reads the preference cookies; anything missing or invalid is `undefined`. */
export const parsePreferenceCookies = (
  cookieHeader: string | null | undefined,
): StoredPreferences => {
  const header = cookieHeader ?? '';
  const locale = cookieValue(header, LOCALE_COOKIE);
  const theme = cookieValue(header, THEME_COOKIE);
  return {
    locale: isLocale(locale) ? locale : undefined,
    theme: isTheme(theme) ? theme : undefined,
  };
};

/** Browser languages (primary subtag) the site has a page for. */
const LANGUAGE_TO_LOCALE: Readonly<Record<string, Locale>> = { es: 'es', ca: 'ca', en: 'en' };

/**
 * The site language for an `Accept-Language` header: the supported language the visitor ranks
 * highest (by q-value, then order). No header → the main language (crawlers, link previews);
 * a header with only other languages → English, the international fallback.
 */
export const localeFromAcceptLanguage = (header: string | null | undefined): Locale => {
  const ranked = (header ?? '')
    .split(',')
    .map((entry, index) => {
      const [tag = '', ...params] = entry.trim().toLowerCase().split(';');
      const q = params.map((p) => /^\s*q=([\d.]+)\s*$/u.exec(p)?.[1]).find((v) => v !== undefined);
      return { language: tag.split('-')[0] ?? '', q: q === undefined ? 1 : Number(q), index };
    })
    .filter((entry) => entry.language !== '' && entry.q > 0)
    .toSorted((a, b) => b.q - a.q || a.index - b.index);
  if (ranked.length === 0) return DEFAULT_LOCALE;
  for (const { language } of ranked) {
    const locale = LANGUAGE_TO_LOCALE[language];
    if (locale !== undefined) return locale;
  }
  return INTERNATIONAL_LOCALE;
};

export const preferenceCookie = (name: string, value: string) =>
  `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`;
