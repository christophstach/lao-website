import { Effect } from 'effect';
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  useContext,
} from 'solid-js';

import { PORTFOLIO_WORKS, UI_COPY } from '../domain/content';
import type { PreferenceStorageError } from '../domain/errors';
import type { Discipline, Locale, Theme, WorkItem } from '../domain/schemas';
import { PreferencesService } from '../services/preferences';
import { appRuntime } from './app-runtime';

export function createPortfolioStore() {
  // Same values on the server and in the hydrating client (both read the preference cookies).
  const initial = appRuntime.runSync(PreferencesService.use((prefs) => prefs.initial));

  const [locale, setLocale] = createSignal<Locale>(initial.locale);
  const [theme, setTheme] = createSignal<Theme>(initial.theme);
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

  // DOM side effects only run in the browser. Preferences are saved only when the visitor
  // actually chooses (the toggles below), so the system theme keeps applying until then.
  createEffect(theme, (currentTheme) => {
    document.documentElement.dataset.theme = currentTheme;
  });

  createEffect(locale, (currentLocale) => {
    document.documentElement.lang = currentLocale;
  });

  // After hydration, follow the operating system's color scheme unless the visitor chose a theme.
  // (The inline script in Document.tsx already painted it; this aligns the toggle's label.)
  onSettled(() => {
    if (!initial.themeChosen) {
      setTheme(appRuntime.runSync(PreferencesService.use((prefs) => prefs.systemTheme)));
    }
  });

  const save = (effect: Effect.Effect<void, PreferenceStorageError, PreferencesService>) =>
    void appRuntime.runPromise(effect.pipe(Effect.ignore));

  // Lock page scroll while a full-screen overlay is open.
  createEffect(
    () => menuOpen() || lightboxId() !== null,
    (locked) => {
      document.documentElement.classList.toggle('is-locked', locked);
    },
  );

  return {
    locale,
    toggleLocale: () => {
      const next: Locale = locale() === 'en' ? 'es' : 'en';
      setLocale(next);
      save(PreferencesService.use((prefs) => prefs.saveLocale(next)));
    },
    theme,
    toggleTheme: () => {
      const next: Theme = theme() === 'gallery' ? 'stage' : 'gallery';
      setTheme(next);
      save(PreferencesService.use((prefs) => prefs.saveTheme(next)));
    },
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

/**
 * The store for the component tree. `App` creates it once per render (per request on the
 * server) and provides it with `<PortfolioContext value={store}>`; default-less, so reading
 * it outside the provider throws instead of silently getting nothing.
 */
export const PortfolioContext = createContext<PortfolioStore>(undefined, { name: 'Portfolio' });

export const usePortfolioStore = () => useContext(PortfolioContext);
