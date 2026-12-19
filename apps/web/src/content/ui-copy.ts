import type { Locale } from '../shared/schemas';
import { ca } from './i18n/ca';
import { en } from './i18n/en';
import { es } from './i18n/es';
import type { UiCopy } from './i18n/types';

export type { UiCopy } from './i18n/types';

/** Each language's own name (endonym), for the language links. Not translated on purpose. */
export const LANGUAGE_NAMES: Readonly<Record<Locale, string>> = {
  es: 'Español',
  ca: 'Català',
  en: 'English',
};

/** All UI text, one file per language in `i18n/`; `UiCopy` makes TypeScript demand every key. */
export const UI_COPY: Readonly<Record<Locale, UiCopy>> = { es, ca, en };
