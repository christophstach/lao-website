import { createEffect, createMemo, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Artwork as ArtworkData } from "../content";
import { usePreferences } from "../i18n/preferences";
import { paths } from "../router";
import { Artwork } from "./Artwork";
import "./Lightbox.css";

type LightboxProps = {
  works: ReadonlyArray<ArtworkData>;
  slug: string | undefined;
  onChange: (slug: string | undefined) => void;
};

export const Lightbox = (props: LightboxProps) => {
  const { t, l } = usePreferences();
  let dialog: HTMLDialogElement | undefined;

  const index = createMemo(() => props.works.findIndex((w) => w.slug === props.slug));
  const current = createMemo(() => props.works[index()]);

  const step = (delta: number) => {
    const n = props.works.length;
    const next = props.works[(index() + delta + n) % n];
    if (next) props.onChange(next.slug);
  };

  createEffect(
    () => props.slug !== undefined,
    (isOpen) => {
      if (!dialog) return;
      if (isOpen && !dialog.open) dialog.showModal();
      if (!isOpen && dialog.open) dialog.close();
    },
  );

  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if (props.slug === undefined) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Portal mount={document.body}>
      <dialog
        class="lightbox"
        ref={(el) => (dialog = el)}
        aria-label={current() ? l(current()!.title) : t().studio.title}
        onClose={() => props.onChange(undefined)}
      >
        <Show when={current()}>
          {(work) => (
            <div class="lightbox__inner">
              <div class="lightbox__media">
                <Artwork
                  style={work().style}
                  seed={work().seed}
                  image={work().image}
                  label={`${l(work().title)}, ${work().year}`}
                />
              </div>
              <div class="lightbox__info">
                <span class="t-micro">
                  {String(index() + 1).padStart(2, "0")} /{" "}
                  {String(props.works.length).padStart(2, "0")}
                </span>
                <h2 class="t-headline t-italic">{l(work().title)}</h2>
                <dl class="lightbox__meta">
                  <dt class="t-micro">{t().studio.series}</dt>
                  <dd>
                    {work().series}, {work().year}
                  </dd>
                  <dt class="t-micro">{t().studio.medium}</dt>
                  <dd>{l(work().medium)}</dd>
                  <dt class="t-micro">{t().studio.format}</dt>
                  <dd>{work().dimensions}</dd>
                </dl>
                <Show when={!work().image}>
                  <p class="t-small">{t().studio.placeholder}</p>
                </Show>
                <Show when={work().available}>
                  <a class="button" href={String(paths.contact)}>
                    {t().studio.enquire}
                  </a>
                </Show>
              </div>
              <div class="lightbox__controls">
                <button
                  type="button"
                  class="lightbox__btn"
                  onClick={() => step(-1)}
                  aria-label={t().studio.prev}
                >
                  ←
                </button>
                <button
                  type="button"
                  class="lightbox__btn"
                  onClick={() => step(1)}
                  aria-label={t().studio.next}
                >
                  →
                </button>
                <button
                  type="button"
                  class="lightbox__close t-label"
                  onClick={() => props.onChange(undefined)}
                >
                  {t().studio.close}
                </button>
              </div>
            </div>
          )}
        </Show>
      </dialog>
    </Portal>
  );
};
