import { For } from 'solid-js';

import { usePortfolioStore } from '../runtime/state';

export function Header() {
  const store = usePortfolioStore();
  return (
    <header class="site-header">
      <div class="container site-header__inner">
        <a href="#home" class="brand-mark">
          <span class="brand-mark__monogram">La O</span>
          <span class="brand-mark__full">María de la O</span>
          <span class="visually-hidden"> — {store.copy().a11y.home}</span>
        </a>

        <nav class="header-nav" aria-label={store.copy().a11y.primaryNav}>
          <For each={store.copy().nav}>
            {(item) => (
              <a class="header-nav__link" href={`#${item.id}`}>
                {item.label}
              </a>
            )}
          </For>
        </nav>

        <div class="header-controls">
          <button type="button" class="control-pill" onClick={() => store.toggleLocale()}>
            <span class={{ 'is-active': store.locale() === 'en' }}>EN</span>
            <span aria-hidden="true">/</span>
            <span class={{ 'is-active': store.locale() === 'es' }}>ES</span>
            <span class="visually-hidden"> — {store.copy().a11y.switchLanguage}</span>
          </button>

          <button
            type="button"
            class="control-pill"
            onClick={() => store.toggleTheme()}
            aria-label={store.copy().a11y.switchTheme}
          >
            {store.theme() === 'gallery' ? store.copy().themeStage : store.copy().themeGallery}
          </button>

          <button
            type="button"
            class="control-pill control-pill--solid"
            onClick={() => store.setMenuOpen(true)}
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
