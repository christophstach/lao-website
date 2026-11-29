import { For } from 'solid-js';

import { GALLERY_ARCHIVE, PORTFOLIO_WORKS } from '../content/works';
import { usePortfolioStore } from '../store/portfolio-store';
import { Photo } from './Photo';

const galleryAlt = PORTFOLIO_WORKS.find((w) => w.image === '/images/gallery-space.jpg')?.alt;

export function GallerySection() {
  const store = usePortfolioStore();
  return (
    <section id="gallery" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{store.copy().sections.gallery.index}</span>
            <h2 class="section__title">{store.copy().sections.gallery.title}</h2>
          </div>
          <p class="section__intro">{store.copy().sections.gallery.intro}</p>
        </div>

        <div class="gallery-feature">
          <Photo
            class="gallery-feature__image"
            src="/images/gallery-space.jpg"
            slot="feature"
            alt={galleryAlt?.[store.locale()] ?? ''}
            width="1376"
            height="768"
          />
          <div>
            <p class="work-card__desc">{store.copy().sections.gallery.body}</p>
            <ul class="archive-list">
              <For each={GALLERY_ARCHIVE}>
                {(entry) => (
                  <li class="archive-list__row">
                    <span class="archive-list__year">{entry.year}</span>
                    <span class="archive-list__title">{entry.title[store.locale()]}</span>
                    <span class="archive-list__role">
                      {entry.role[store.locale()]} · {entry.venue}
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
