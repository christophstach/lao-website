import { createEffect, createMemo, Show } from 'solid-js';

import { usePortfolioStore } from '../store/portfolio-store';

const pad = (n: number) => String(n).padStart(2, '0');

/** Artwork viewer built on <dialog>; ← / → page through the visible works, Escape closes. */
export function Lightbox() {
  const store = usePortfolioStore();
  let dialog: HTMLDialogElement | undefined;

  const works = () => store.lightboxWorks();
  const position = createMemo(() => works().findIndex((w) => w.id === store.lightboxId()));
  const current = createMemo(() => works()[position()]);

  const step = (delta: number) => {
    const list = works();
    if (list.length === 0) return;
    const next = list[(position() + delta + list.length) % list.length];
    if (next) store.setLightboxId(next.id);
  };
  const close = () => store.setLightboxId(null);

  createEffect(
    () => store.lightboxId() !== null,
    (open) => {
      if (!dialog) return;
      if (open && !dialog.open) dialog.showModal();
      if (!open && dialog.open) dialog.close();
    },
  );

  return (
    <dialog
      class="lightbox"
      ref={(el) => (dialog = el)}
      aria-label={store.copy().a11y.lightbox}
      onClose={close}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      <Show when={current()}>
        {(item) => (
          <>
            <div class="lightbox__bar">
              <span>
                {pad(position() + 1)} / {pad(works().length)} — {item().title[store.locale()]}
              </span>
              <button type="button" class="control-pill control-pill--inverse" onClick={close}>
                {store.copy().closeLabel}
              </button>
            </div>

            <div class="lightbox__stage">
              <img src={item().image} alt={item().alt[store.locale()]} />
            </div>

            <div class="lightbox__controls">
              <button
                type="button"
                class="control-pill control-pill--inverse"
                onClick={() => step(-1)}
              >
                {store.copy().lightbox.prev}
              </button>
              <span>{item().medium[store.locale()]}</span>
              <button
                type="button"
                class="control-pill control-pill--inverse"
                onClick={() => step(1)}
              >
                {store.copy().lightbox.next}
              </button>
            </div>
          </>
        )}
      </Show>
    </dialog>
  );
}
