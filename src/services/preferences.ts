import { getRequestEvent, isServer } from '@solidjs/web';
import { Context, Effect, Layer } from 'effect';

import { PreferenceStorageError } from '../domain/errors';
import {
  DEFAULT_THEME,
  LOCALE_COOKIE,
  THEME_COOKIE,
  localeFromAcceptLanguage,
  parsePreferenceCookies,
  preferenceCookie,
} from '../domain/preferences';
import type { Locale, Theme } from '../domain/schemas';

export interface InitialPreferences {
  readonly locale: Locale;
  readonly theme: Theme;
  /** True when the theme came from the visitor's own choice (cookie). */
  readonly themeChosen: boolean;
}

export interface PreferencesServiceApi {
  /**
   * The preferences to render with. Server and client derive them from the same
   * cookies, so the hydrated app matches the server-rendered HTML.
   */
  readonly initial: Effect.Effect<InitialPreferences>;
  /** The operating system's color scheme (client only; the default theme on the server). */
  readonly systemTheme: Effect.Effect<Theme>;
  readonly saveLocale: (locale: Locale) => Effect.Effect<void, PreferenceStorageError>;
  readonly saveTheme: (theme: Theme) => Effect.Effect<void, PreferenceStorageError>;
}

export class PreferencesService extends Context.Service<
  PreferencesService,
  PreferencesServiceApi
>()('lao/PreferencesService') {}

const serverInitial = Effect.sync((): InitialPreferences => {
  const headers = getRequestEvent()?.request.headers;
  const stored = parsePreferenceCookies(headers?.get('cookie'));
  return {
    locale: stored.locale ?? localeFromAcceptLanguage(headers?.get('accept-language')),
    theme: stored.theme ?? DEFAULT_THEME,
    themeChosen: stored.theme !== undefined,
  };
});

const clientInitial = Effect.sync((): InitialPreferences => {
  const stored = parsePreferenceCookies(document.cookie);
  // Without a cookie the server chose the language from Accept-Language and put it on <html lang>.
  const rendered = document.documentElement.lang;
  return {
    locale: stored.locale ?? (rendered === 'es' ? 'es' : 'en'),
    theme: stored.theme ?? DEFAULT_THEME,
    themeChosen: stored.theme !== undefined,
  };
});

const writeCookie = (name: string, value: string) =>
  Effect.try({
    try: () => {
      document.cookie = preferenceCookie(name, value);
    },
    catch: (cause) => new PreferenceStorageError({ key: name, cause }),
  });

export const PreferencesLive = Layer.succeed(PreferencesService, {
  initial: Effect.suspend(() => (isServer ? serverInitial : clientInitial)),
  systemTheme: Effect.sync((): Theme =>
    !isServer && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'stage'
      : DEFAULT_THEME,
  ),
  saveLocale: (locale) => writeCookie(LOCALE_COOKIE, locale),
  saveTheme: (theme) => writeCookie(THEME_COOKIE, theme),
});
