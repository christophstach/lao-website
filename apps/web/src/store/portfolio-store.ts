import { getRequestEvent, isServer } from '@solidjs/web';
import { useLocation } from '@tanstack/solid-router';
import { Effect } from 'effect';
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  useContext,
} from 'solid-js';

import { UI_COPY } from '../content/ui-copy';
import { PORTFOLIO_WORKS } from '../content/works';
import { appRuntime } from '../runtime/app-runtime';
import { PreferencesService } from '../services/preferences';
import type { PreferenceStorageError } from '../shared/errors';
import { LOCALE_PATH, localeFromPath } from '../shared/preferences';
import type { Discipline, Locale, Theme, WorkItem } from '../shared/schemas';

/** Origin of the page (`https://…`), for the absolute URLs in canonical and hreflang links. */
const pageOrigin = () => {
  if (!isServer) return location.origin;
  const url = getRequestEvent()?.request.url;
  return url === undefined ? '' : new URL(url).origin;
};

/** Must be created inside the router: the language is the current URL's (`/` or `/en`). */
export function createPortfolioStore() {
  // Same values on the server and in the hydrating client (both read the URL and cookies).
  const initial = appRuntime.runSync(PreferencesService.use((prefs) => prefs.initial));
  const routerLocation = useLocation();

  /** The language page the URL is, or undefined off them (the 404 page). */
  const pageLocale = createMemo(() => localeFromPath(routerLocation().pathname));
  const locale = createMemo<Locale>(() => pageLocale() ?? initial.locale);
  const [theme, setTheme] = createSignal<Theme>(initial.theme);
  const [discipline, setDiscipline] = createSignal<Discipline>('all');
  const [menuOpen, setMenuOpen] = createSignal(false);
  /** id of the work shown in the lightbox, or null when closed. */
  const [lightboxId, setLightboxId] = createSignal<string | null>(null);
  /**
   * The work the lightbox shows or last showed (kept after closing): its grid image carries the
   * view-transition name, so opening grows that picture and closing shrinks it back.
   */
  const [lightboxOriginId, setLightboxOriginId] = createSignal<string | null>(null);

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
    void appRuntime.runPromise(effect.pipe(Effect.ignore({ log: true })));

  // Lock page scroll while a full-screen overlay is open.
  createEffect(
    () => menuOpen() || lightboxId() !== null,
    (locked) => {
      document.documentElement.classList.toggle('is-locked', locked);
    },
  );

  return {
    locale,
    isNotFound: () => pageLocale() === undefined,
    origin: pageOrigin(),
    /** URL path of a language's page; in-page anchors are `${localePath(locale())}#id`. */
    localePath: (target: Locale) => LOCALE_PATH[target],
    /**
     * Remembers an explicit language choice (the language links), so the server sends a
     * returning visitor of `/` to the page in that language.
     */
    rememberLocale: (target: Locale) => {
      save(PreferencesService.use((prefs) => prefs.saveLocale(target)));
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
    setLightboxId: (id: string | null) => {
      if (id !== null) setLightboxOriginId(id);
      setLightboxId(id);
    },
    lightboxOriginId,
    setLightboxOriginId,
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
