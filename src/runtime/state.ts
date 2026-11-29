import { Effect } from 'effect';
import { createEffect, createMemo, createSignal } from 'solid-js';

import { PORTFOLIO_WORKS, UI_COPY } from '../domain/content';
import type { Discipline, Locale, Theme, WorkItem } from '../domain/schemas';
import { PreferencesService } from '../services/preferences';
import { appRuntime } from './app-runtime';

export function createPortfolioStore() {
  const initialLocale = appRuntime.runSync(PreferencesService.use((prefs) => prefs.loadLocale()));
  const initialTheme = appRuntime.runSync(PreferencesService.use((prefs) => prefs.loadTheme()));

  const [locale, setLocale] = createSignal<Locale>(initialLocale);
  const [theme, setTheme] = createSignal<Theme>(initialTheme);
  const [discipline, setDiscipline] = createSignal<Discipline>('all');
  const [menuOpen, setMenuOpen] = createSignal(false);
  /** id of the work shown in the lightbox, or null when closed. */
  const [lightboxId, setLightboxId] = createSignal<string | null>(null);

  const copy = createMemo(() => UI_COPY[locale()]);

  const filteredWorks = createMemo<ReadonlyArray<WorkItem>>(() => {
    const active = discipline();
    return active === 'all'
      ? PORTFOLIO_WORKS
      : PORTFOLIO_WORKS.filter((item) => item.discipline === active);
  });

  /** The lightbox pages through what is currently visible in the grid. */
  const lightboxWorks = createMemo<ReadonlyArray<WorkItem>>(() => {
    const id = lightboxId();
    const visible = filteredWorks();
    return id !== null && !visible.some((work) => work.id === id) ? PORTFOLIO_WORKS : visible;
  });

  createEffect(theme, (currentTheme) => {
    document.documentElement.dataset.theme = currentTheme;
    void appRuntime.runPromise(
      PreferencesService.use((prefs) => prefs.saveTheme(currentTheme)).pipe(Effect.ignore),
    );
  });

  createEffect(locale, (currentLocale) => {
    document.documentElement.lang = currentLocale;
    void appRuntime.runPromise(
      PreferencesService.use((prefs) => prefs.saveLocale(currentLocale)).pipe(Effect.ignore),
    );
  });

  // Lock page scroll while a full-screen overlay is open.
  createEffect(
    () => menuOpen() || lightboxId() !== null,
    (locked) => {
      document.documentElement.classList.toggle('is-locked', locked);
    },
  );

  return {
    locale,
    toggleLocale: () => setLocale((prev) => (prev === 'en' ? 'es' : 'en')),
    theme,
    toggleTheme: () => setTheme((prev) => (prev === 'gallery' ? 'stage' : 'gallery')),
    discipline,
    setDiscipline,
    menuOpen,
    setMenuOpen,
    lightboxId,
    setLightboxId,
    lightboxWorks,
    copy,
    filteredWorks,
  };
}

export type PortfolioStore = ReturnType<typeof createPortfolioStore>;
