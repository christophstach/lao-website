import { createEffect, For } from 'solid-js';

import { usePortfolioStore } from '../runtime/state';

/** Full-screen menu built on <dialog>: native focus trap, Escape to close, inert page. */
export function MenuOverlay() {
  const store = usePortfolioStore();
  let dialog: HTMLDialogElement | undefined;
  const close = () => store.setMenuOpen(false);

  createEffect(
    () => store.menuOpen(),
    (open) => {
      if (!dialog) return;
      if (open && !dialog.open) dialog.showModal();
      if (!open && dialog.open) dialog.close();
    },
  );

  return (
    <dialog
      id="site-menu"
      class="menu-overlay"
      ref={(el) => (dialog = el)}
      aria-label={store.copy().a11y.siteNav}
      onClose={close}
    >
      <div class="menu-overlay__top">
        <span class="brand-mark__monogram">La O</span>
        <button type="button" class="control-pill control-pill--inverse" onClick={close}>
          {store.copy().closeLabel}
        </button>
      </div>

      <nav aria-label={store.copy().a11y.siteNav}>
        <ul class="menu-overlay__list">
          <For each={store.copy().nav}>
            {(item) => (
              <li class="menu-overlay__item">
                <a class="menu-overlay__link" href={`#${item.id}`} onClick={close}>
                  <span class="menu-overlay__index">{item.index}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </nav>

      <div class="menu-overlay__footer">
        <span>{store.copy().footer.tagline}</span>
        <button
          type="button"
          class="control-pill control-pill--inverse"
          onClick={() => store.toggleLocale()}
        >
          <span class={{ 'is-active': store.locale() === 'en' }}>EN</span>
          <span aria-hidden="true">/</span>
          <span class={{ 'is-active': store.locale() === 'es' }}>ES</span>
          <span class="visually-hidden"> — {store.copy().a11y.switchLanguage}</span>
        </button>
      </div>
    </dialog>
  );
}
