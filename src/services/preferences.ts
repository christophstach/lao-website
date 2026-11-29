import { Context, Effect, Layer, Schema } from 'effect';

import { PreferenceStorageError } from '../domain/errors';
import { LocaleSchema, ThemeSchema, type Locale, type Theme } from '../domain/schemas';

const LOCALE_KEY = 'lao:locale';
const THEME_KEY = 'lao:theme';

export interface PreferencesServiceApi {
  readonly loadLocale: () => Effect.Effect<Locale>;
  readonly saveLocale: (locale: Locale) => Effect.Effect<void, PreferenceStorageError>;
  readonly loadTheme: () => Effect.Effect<Theme>;
  readonly saveTheme: (theme: Theme) => Effect.Effect<void, PreferenceStorageError>;
}

export class PreferencesService extends Context.Service<
  PreferencesService,
  PreferencesServiceApi
>()('lao/PreferencesService') {}

/** Read a stored value, falling back when storage is unavailable, empty or invalid. */
const readSafe = <A>(key: string, schema: Schema.Codec<A, string>, fallback: () => A) =>
  Effect.try({
    try: () => window.localStorage.getItem(key),
    catch: (cause) => new PreferenceStorageError({ key, cause }),
  }).pipe(
    Effect.flatMap((raw) =>
      raw === null ? Effect.succeed(fallback()) : Schema.decodeUnknownEffect(schema)(raw),
    ),
    Effect.orElseSucceed(fallback),
  );

const writeSafe = (key: string, value: string) =>
  Effect.try({
    try: () => window.localStorage.setItem(key, value),
    catch: (cause) => new PreferenceStorageError({ key, cause }),
  });

const systemLocale = (): Locale =>
  navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';

const systemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'stage' : 'gallery';

export const PreferencesLive = Layer.succeed(PreferencesService, {
  loadLocale: () => readSafe(LOCALE_KEY, LocaleSchema, systemLocale),
  saveLocale: (locale) => writeSafe(LOCALE_KEY, locale),
  loadTheme: () => readSafe(THEME_KEY, ThemeSchema, systemTheme),
  saveTheme: (theme) => writeSafe(THEME_KEY, theme),
});
