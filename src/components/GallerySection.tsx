import { For } from 'solid-js';

import { GALLERY_ARCHIVE, PORTFOLIO_WORKS } from '../domain/content';
import type { PortfolioStore } from '../runtime/state';

interface GallerySectionProps {
  readonly store: PortfolioStore;
}

const galleryAlt = PORTFOLIO_WORKS.find((w) => w.image === '/images/gallery-space.jpg')?.alt;

export function GallerySection(props: GallerySectionProps) {
  return (
    <section id="gallery" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{props.store.copy().sections.gallery.index}</span>
            <h2 class="section__title">{props.store.copy().sections.gallery.title}</h2>
          </div>
          <p class="section__intro">{props.store.copy().sections.gallery.intro}</p>
        </div>

        <div class="gallery-feature">
          <img
            class="gallery-feature__image"
            src="/images/gallery-space.jpg"
            alt={galleryAlt?.[props.store.locale()] ?? ''}
            width="1376"
            height="768"
            loading="lazy"
            decoding="async"
          />
          <div>
            <p class="work-card__desc">{props.store.copy().sections.gallery.body}</p>
            <ul class="archive-list">
              <For each={GALLERY_ARCHIVE}>
                {(entry) => (
                  <li class="archive-list__row">
                    <span class="archive-list__year">{entry.year}</span>
                    <span class="archive-list__title">{entry.title[props.store.locale()]}</span>
                    <span class="archive-list__role">
                      {entry.role[props.store.locale()]} · {entry.venue}
                    </span>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
