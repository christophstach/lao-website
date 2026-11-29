import { For } from 'solid-js';

import type { PortfolioStore } from '../runtime/state';

interface HeaderProps {
  readonly store: PortfolioStore;
}

export function Header(props: HeaderProps) {
  return (
    <header class="site-header">
      <div class="container site-header__inner">
        <a href="#home" class="brand-mark" aria-label="María de la O — Home">
          <span class="brand-mark__monogram">La O</span>
          <span class="brand-mark__full">María de la O</span>
        </a>

        <nav class="header-nav" aria-label="Primary navigation">
          <For each={props.store.copy().nav}>
            {(item) => (
              <a class="header-nav__link" href={`#${item().id}`}>
                {item().label}
              </a>
            )}
          </For>
        </nav>

        <div class="header-controls">
          <button
            type="button"
            class="control-pill"
            onClick={props.store.toggleLocale}
            aria-label="Switch language"
          >
            {props.store.locale() === 'en' ? 'EN / es' : 'en / ES'}
          </button>

          <button
            type="button"
            class="control-pill"
            onClick={props.store.toggleTheme}
            aria-label="Toggle Gallery and Stage theme"
          >
            {props.store.theme() === 'gallery'
              ? props.store.copy().themeStage
              : props.store.copy().themeGallery}
          </button>

          <button
            type="button"
            class="control-pill control-pill--solid"
            onClick={() => props.store.setMenuOpen(true)}
            aria-expanded={props.store.menuOpen()}
          >
            {props.store.copy().menuLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
