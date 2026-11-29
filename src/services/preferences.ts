import { getRequestEvent, isServer } from '@solidjs/web';
import { Context, Effect, Layer, Schema } from 'effect';

import { PreferenceStorageError } from '../shared/errors';
import {
  DEFAULT_LOCALE,
  DARK_THEME,
  DEFAULT_THEME,
  LOCALE_COOKIE,
  THEME_COOKIE,
  localeFromAcceptLanguage,
  localeFromPath,
  parsePreferenceCookies,
  preferenceCookie,
} from '../shared/preferences';
import { LocaleSchema, type Locale, type Theme } from '../shared/schemas';

export interface InitialPreferences {
  readonly locale: Locale;
  readonly theme: Theme;
  /** True when the theme came from the visitor's own choice (cookie). */
  readonly themeChosen: boolean;
}

export interface PreferencesServiceApi {
  /**
   * The preferences to render with. Server and client derive them from the same URL and
   * cookies, so the hydrated app matches the server-rendered HTML. The language comes from
   * the URL (`/` Spanish, `/en` English); only off those pages (a 404) from the cookie,
   * then `Accept-Language`.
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

/** Server render: the request's URL, cookies and `Accept-Language`. */
const PreferencesServerLive = Layer.succeed(PreferencesService, {
  initial: Effect.sync((): InitialPreferences => {
    const request = getRequestEvent()?.request;
    const headers = request?.headers;
    const stored = parsePreferenceCookies(headers?.get('cookie'));
    const pathLocale = request ? localeFromPath(new URL(request.url).pathname) : undefined;
    return {
      locale:
        pathLocale ?? stored.locale ?? localeFromAcceptLanguage(headers?.get('accept-language')),
      theme: stored.theme ?? DEFAULT_THEME,
      themeChosen: stored.theme !== undefined,
    };
  }),
  // The server cannot know the visitor's color scheme; the client switches after hydration.
  systemTheme: Effect.succeed(DEFAULT_THEME),
  // Preferences are only saved on a click, which never happens during a server render.
  saveLocale: () =>
    Effect.fail(new PreferenceStorageError({ key: LOCALE_COOKIE, cause: 'not in a browser' })),
  saveTheme: () =>
    Effect.fail(new PreferenceStorageError({ key: THEME_COOKIE, cause: 'not in a browser' })),
});

const writeCookie = (name: string, value: string) =>
  Effect.try({
    try: () => {
      document.cookie = preferenceCookie(name, value);
    },
    catch: (cause) => new PreferenceStorageError({ key: name, cause }),
  });

const isLocale = Schema.is(LocaleSchema);

/** Browser: `location`, `document.cookie` and the server-rendered `<html lang>`. */
const PreferencesBrowserLive = Layer.succeed(PreferencesService, {
  initial: Effect.sync((): InitialPreferences => {
    const stored = parsePreferenceCookies(document.cookie);
    // Off a language page (404) without a cookie, the server chose the language from
    // Accept-Language and put it on <html lang>.
    const rendered = document.documentElement.lang;
    return {
      locale:
        localeFromPath(location.pathname) ??
        stored.locale ??
        (isLocale(rendered) ? rendered : DEFAULT_LOCALE),
      theme: stored.theme ?? DEFAULT_THEME,
      themeChosen: stored.theme !== undefined,
    };
  }),
  systemTheme: Effect.sync((): Theme =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK_THEME : DEFAULT_THEME,
  ),
  saveLocale: (locale) => writeCookie(LOCALE_COOKIE, locale),
  saveTheme: (theme) => writeCookie(THEME_COOKIE, theme),
});

/** Chosen once per bundle: `isServer` is a build-time constant of each Vite environment. */
export const PreferencesLive = isServer ? PreferencesServerLive : PreferencesBrowserLive;
