import { For } from 'solid-js';

import { usePortfolioStore } from '../store/portfolio-store';
import { LanguageSwitch } from './LanguageSwitch';
import { revealFrom, withViewTransition } from './view-transition';

export function Header() {
  const store = usePortfolioStore();
  return (
    <header class="site-header">
      <div class="container site-header__inner">
        <a href={`${store.localePath(store.locale())}#home`} class="brand-mark">
          <span class="brand-mark__monogram">La O</span>
          <span class="brand-mark__full">María de la O</span>
          <span class="visually-hidden"> — {store.copy().a11y.home}</span>
        </a>

        <nav class="header-nav" aria-label={store.copy().a11y.primaryNav}>
          <For each={store.copy().nav}>
            {(item) => (
              <a class="header-nav__link" href={`${store.localePath(store.locale())}#${item.id}`}>
                {item.label}
              </a>
            )}
          </For>
        </nav>

        <div class="header-controls">
          <LanguageSwitch />

          <button
            type="button"
            class="control-pill theme-toggle"
            onClick={(e) => {
              revealFrom(e.currentTarget);
              withViewTransition('theme', () => {
                store.toggleTheme();
              });
            }}
            aria-label={store.copy().a11y.switchTheme}
          >
            {/* Both icons are rendered; CSS shows the one for the theme you switch to (moon in
                Galería, sun in Escena) from `[data-theme]`, so it is right before hydration too. */}
            <svg
              class="theme-icon theme-icon--moon"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
            </svg>
            <svg
              class="theme-icon theme-icon--sun"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          </button>

          <button
            type="button"
            class="control-pill control-pill--solid"
            onClick={() => {
              store.setMenuOpen(true);
            }}
            aria-expanded={store.menuOpen() ? 'true' : 'false'}
            aria-controls="site-menu"
          >
            {store.copy().menuLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
