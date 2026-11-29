import { Effect } from 'effect';
import { createEffect, createMemo, createSignal } from 'solid-js';

import { PORTFOLIO_WORKS, UI_COPY } from '../domain/content';
import type { Discipline, Locale, Theme, WorkItem } from '../domain/schemas';
import { PreferencesService } from '../services/preferences';
import { appRuntime } from './app-runtime';

export function createPortfolioStore() {
  const initialLocale = appRuntime.runSync(
    Effect.flatMap(PreferencesService, (prefs) => prefs.loadLocale()),
  );
  const initialTheme = appRuntime.runSync(
    Effect.flatMap(PreferencesService, (prefs) => prefs.loadTheme()),
  );

  const [locale, setLocale] = createSignal<Locale>(initialLocale);
  const [theme, setTheme] = createSignal<Theme>(initialTheme);
  const [discipline, setDiscipline] = createSignal<Discipline>('all');
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [lightboxIndex, setLightboxIndex] = createSignal<number | null>(null);

  const copy = createMemo(() => UI_COPY[locale()]);

  const filteredWorks = createMemo<readonly WorkItem[]>(() => {
    const active = discipline();
    return active === 'all'
      ? PORTFOLIO_WORKS
      : PORTFOLIO_WORKS.filter((item) => item.discipline === active);
  });

  // SolidJS 2.0 split createEffect(source, callback)
  createEffect(theme, (currentTheme) => {
    document.documentElement.dataset.theme = currentTheme;
    void appRuntime.runPromise(
      Effect.flatMap(PreferencesService, (prefs) => prefs.saveTheme(currentTheme)).pipe(
        Effect.ignore,
      ),
    );
  });

  createEffect(locale, (currentLocale) => {
    document.documentElement.lang = currentLocale;
    void appRuntime.runPromise(
      Effect.flatMap(PreferencesService, (prefs) => prefs.saveLocale(currentLocale)).pipe(
        Effect.ignore,
      ),
    );
  });

  const toggleLocale = () => setLocale((prev) => (prev === 'en' ? 'es' : 'en'));
  const toggleTheme = () => setTheme((prev) => (prev === 'gallery' ? 'stage' : 'gallery'));

  return {
    locale,
    setLocale,
    toggleLocale,
    theme,
    setTheme,
    toggleTheme,
    discipline,
    setDiscipline,
    menuOpen,
    setMenuOpen,
    lightboxIndex,
    setLightboxIndex,
    copy,
    filteredWorks,
  };
}

export type PortfolioStore = ReturnType<typeof createPortfolioStore>;
