import { For } from 'solid-js';

import type { PortfolioStore } from '../runtime/state';

interface HeaderProps {
  readonly store: PortfolioStore;
}

export function Header(props: HeaderProps) {
  return (
    <header class="site-header">
      <div class="container site-header__inner">
        <a href="#home" class="brand-mark">
          <span class="brand-mark__monogram">La O</span>
          <span class="brand-mark__full">María de la O</span>
          <span class="visually-hidden"> — {props.store.copy().a11y.home}</span>
        </a>

        <nav class="header-nav" aria-label={props.store.copy().a11y.primaryNav}>
          <For each={props.store.copy().nav}>
            {(item) => (
              <a class="header-nav__link" href={`#${item.id}`}>
                {item.label}
              </a>
            )}
          </For>
        </nav>

        <div class="header-controls">
          <button type="button" class="control-pill" onClick={() => props.store.toggleLocale()}>
            <span class={{ 'is-active': props.store.locale() === 'en' }}>EN</span>
            <span aria-hidden="true">/</span>
            <span class={{ 'is-active': props.store.locale() === 'es' }}>ES</span>
            <span class="visually-hidden"> — {props.store.copy().a11y.switchLanguage}</span>
          </button>

          <button
            type="button"
            class="control-pill"
            onClick={() => props.store.toggleTheme()}
            aria-label={props.store.copy().a11y.switchTheme}
          >
            {props.store.theme() === 'gallery'
              ? props.store.copy().themeStage
              : props.store.copy().themeGallery}
          </button>

          <button
            type="button"
            class="control-pill control-pill--solid"
            onClick={() => props.store.setMenuOpen(true)}
            aria-expanded={props.store.menuOpen() ? 'true' : 'false'}
            aria-controls="site-menu"
          >
            {props.store.copy().menuLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
