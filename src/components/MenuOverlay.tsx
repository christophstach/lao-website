import { For, Show } from 'solid-js';

import type { PortfolioStore } from '../runtime/state';

interface MenuOverlayProps {
  readonly store: PortfolioStore;
}

export function MenuOverlay(props: MenuOverlayProps) {
  const close = () => props.store.setMenuOpen(false);

  return (
    <Show when={props.store.menuOpen()}>
      <div class="menu-overlay" role="dialog" aria-modal="true" aria-label="Site navigation">
        <div class="menu-overlay__top">
          <span class="brand-mark__monogram">La O</span>
          <button type="button" class="control-pill" onClick={close}>
            {props.store.copy().closeLabel}
          </button>
        </div>

        <ul class="menu-overlay__list">
          <For each={props.store.copy().nav}>
            {(item) => (
              <li class="menu-overlay__item">
                <a class="menu-overlay__link" href={`#${item().id}`} onClick={close}>
                  <span class="menu-overlay__index">{item().index}</span>
                  <span>{item().label}</span>
                </a>
              </li>
            )}
          </For>
        </ul>

        <div class="menu-overlay__footer">
          <span>María de la O — Ballet · Contemporary · Visual Art</span>
          <span>EN / ES</span>
        </div>
      </div>
    </Show>
  );
}
