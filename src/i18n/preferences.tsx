import { createContext, createEffect, createMemo, createSignal, useContext } from "solid-js";
import type { Accessor, ParentComponent } from "solid-js";
import type { Localized } from "../content";
import { dictionaries, locales } from "./dictionary";
import type { Dictionary, Locale } from "./dictionary";

export type Theme = "light" | "dark";

type Preferences = {
  locale: Accessor<Locale>;
  setLocale: (locale: Locale) => void;
  t: Accessor<Dictionary>;
  /** Pick the current locale's string from a localized content value. */
  l: (value: Localized) => string;
  theme: Accessor<Theme>;
  toggleTheme: () => void;
};

const PreferencesContext = createContext<Preferences>();

const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage unavailable (private mode) — preference just won't persist */
    }
  },
};

const isLocale = (value: string | null): value is Locale =>
  value !== null && (locales as ReadonlyArray<string>).includes(value);

const initialLocale = (): Locale => {
  const stored = storage.get("lao:locale");
  if (isLocale(stored)) return stored;
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
};

const initialTheme = (): Theme => {
  const stored = storage.get("lao:theme");
  if (stored === "light" || stored === "dark") return stored;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const PreferencesProvider: ParentComponent = (props) => {
  const [locale, setLocaleSignal] = createSignal<Locale>(initialLocale());
  const [theme, setTheme] = createSignal<Theme>(initialTheme());
  const t = createMemo(() => dictionaries[locale()]);

  createEffect(
    () => locale(),
    (value) => {
      document.documentElement.lang = value;
    },
  );
  createEffect(
    () => theme(),
    (value) => {
      document.documentElement.dataset.theme = value;
    },
  );

  const value: Preferences = {
    locale,
    setLocale: (next) => {
      setLocaleSignal(next);
      storage.set("lao:locale", next);
    },
    t,
    l: (localized) => localized[locale()],
    theme,
    toggleTheme: () => {
      const next: Theme = theme() === "dark" ? "light" : "dark";
      setTheme(next);
      storage.set("lao:theme", next);
    },
  };

  return <PreferencesContext value={value}>{props.children}</PreferencesContext>;
};

export const usePreferences = () => useContext(PreferencesContext);
