import { Show, createEffect, onCleanup } from 'solid-js';

import { PORTFOLIO_WORKS } from '../domain/content';
import type { PortfolioStore } from '../runtime/state';

interface LightboxProps {
  readonly store: PortfolioStore;
}

export function Lightbox(props: LightboxProps) {
  const currentItem = () => {
    const idx = props.store.lightboxIndex();
    return idx === null ? null : (PORTFOLIO_WORKS[idx] ?? null);
  };

  const step = (delta: number) => {
    const idx = props.store.lightboxIndex();
    if (idx === null) return;
    const next = (idx + delta + PORTFOLIO_WORKS.length) % PORTFOLIO_WORKS.length;
    props.store.setLightboxIndex(next);
  };

  createEffect(props.store.lightboxIndex, (idx) => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') props.store.setLightboxIndex(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => window.removeEventListener('keydown', onKey));
  });

  return (
    <Show when={currentItem()}>
      {(item) => (
        <div class="lightbox" role="dialog" aria-modal="true" aria-label="Artwork Lightbox">
          <div class="lightbox__bar">
            <span>
              {item().index} / 0{PORTFOLIO_WORKS.length} — {item().title[props.store.locale()]}
            </span>
            <button
              type="button"
              class="control-pill"
              onClick={() => props.store.setLightboxIndex(null)}
            >
              {props.store.copy().closeLabel}
            </button>
          </div>

          <div class="lightbox__stage">
            <img src={item().image} alt={item().title[props.store.locale()]} />
          </div>

          <div class="lightbox__controls">
            <button type="button" class="control-pill" onClick={() => step(-1)}>
              ← Prev
            </button>
            <span>{item().medium[props.store.locale()]}</span>
            <button type="button" class="control-pill" onClick={() => step(1)}>
              Next →
            </button>
          </div>
        </div>
      )}
    </Show>
  );
}
