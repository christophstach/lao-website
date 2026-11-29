import { Schema } from 'effect';

import { LocaleSchema, ThemeSchema, type Locale, type Theme } from './schemas';

/**
 * Locale and theme live in cookies (not localStorage) so the server can render the
 * visitor's language and theme, and the client hydrates with the same values.
 * The inline script in `Document.tsx` reads `THEME_COOKIE` too — keep the names in sync.
 */
export const LOCALE_COOKIE = 'lao_locale';
export const THEME_COOKIE = 'lao_theme';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Theme rendered when the visitor has not chosen one (the client may switch to the system theme). */
export const DEFAULT_THEME: Theme = 'gallery';

/** Browser UI color (`<meta name="theme-color">`) per theme: each theme's `--color-bg`. */
export const THEME_COLOR: Readonly<Record<Theme, string>> = {
  gallery: '#f6f3ee',
  stage: '#11100f',
};

/** Every supported language, in display order. */
export const LOCALES: ReadonlyArray<Locale> = ['en', 'es'];

/** URL path of each language's page: English at the root (also `x-default`), Spanish under `/es`. */
export const LOCALE_PATH: Readonly<Record<Locale, string>> = { en: '/', es: '/es' };

/** The language a URL path is the page of, or `undefined` for any other path (a 404). */
export const localeFromPath = (pathname: string): Locale | undefined => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === LOCALE_PATH.en) return 'en';
  if (path === LOCALE_PATH.es) return 'es';
  return undefined;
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

/** First supported language in an `Accept-Language` header, in the visitor's order. */
export const localeFromAcceptLanguage = (header: string | null | undefined): Locale => {
  for (const entry of (header ?? '').split(',')) {
    const tag = entry.split(';')[0]?.trim().toLowerCase() ?? '';
    if (tag.startsWith('es')) return 'es';
    if (tag.startsWith('en')) return 'en';
  }
  return 'en';
};

export const preferenceCookie = (name: string, value: string) =>
  `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`;
