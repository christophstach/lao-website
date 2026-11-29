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

export class PreferencesService extends Context.Tag('lao/PreferencesService')<
  PreferencesService,
  PreferencesServiceApi
>() {}

const readSafe = <A>(key: string, schema: Schema.Schema<A>, fallback: A): Effect.Effect<A> =>
  Effect.try({
    try: () => window.localStorage.getItem(key),
    catch: (cause) => new PreferenceStorageError({ key, cause }),
  }).pipe(
    Effect.flatMap((raw) => (raw ? Schema.decodeUnknown(schema)(raw) : Effect.succeed(fallback))),
    Effect.orElseSucceed(() => fallback),
  );

const writeSafe = (key: string, value: string): Effect.Effect<void, PreferenceStorageError> =>
  Effect.try({
    try: () => {
      window.localStorage.setItem(key, value);
    },
    catch: (cause) => new PreferenceStorageError({ key, cause }),
  });

export const PreferencesLive = Layer.succeed(PreferencesService, {
  loadLocale: () => readSafe(LOCALE_KEY, LocaleSchema, 'en'),
  saveLocale: (locale) => writeSafe(LOCALE_KEY, locale),
  loadTheme: () => readSafe(THEME_KEY, ThemeSchema, 'gallery'),
  saveTheme: (theme) => writeSafe(THEME_KEY, theme),
});
