import { flush, For } from 'solid-js';

import type { Discipline } from '../shared/schemas';
import { usePortfolioStore } from '../store/portfolio-store';
import { withViewTransition } from './view-transition';

const DISCIPLINES: ReadonlyArray<Discipline> = [
  'all',
  'ballet',
  'contemporary',
  'visual',
  'gallery',
];

export function MovementSection() {
  const store = usePortfolioStore();
  return (
    <section id="movement" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{store.copy().sections.movement.index}</span>
            <h2 class="section__title">{store.copy().sections.movement.title}</h2>
          </div>
          <p class="section__intro">{store.copy().sections.movement.intro}</p>
        </div>

        <fieldset class="filter-bar">
          <legend class="visually-hidden">{store.copy().a11y.filterWorks}</legend>
          <For each={DISCIPLINES}>
            {(item) => (
              <button
                type="button"
                class="filter-btn"
                aria-pressed={store.discipline() === item ? 'true' : 'false'}
                onClick={() => {
                  if (store.discipline() !== item) {
                    withViewTransition('filter', () => {
                      store.setDiscipline(item);
                    });
                  }
                }}
              >
                {store.copy().filters[item]}
              </button>
            )}
          </For>
        </fieldset>

        <div class="works-grid" aria-live="polite">
          <For each={store.filteredWorks()}>
            {(work) => (
              <article class="work-card" style={{ 'view-transition-name': `work-${work.id}` }}>
                <button
                  type="button"
                  class={['work-card__media', { 'work-card__media--portrait': work.portrait }]}
                  onClick={() => {
                    // Name this card's image first, so the transition starts from it.
                    store.setLightboxOriginId(work.id);
                    flush();
                    withViewTransition('lightbox', () => {
                      store.setLightboxId(work.id);
                    });
                  }}
                  aria-label={`${store.copy().a11y.inspect}: ${work.title[store.locale()]}`}
                >
                  <img
                    src={work.image}
                    alt={work.alt[store.locale()]}
                    style={{
                      'view-transition-name':
                        store.lightboxId() === null && store.lightboxOriginId() === work.id
                          ? 'lightbox-image'
                          : 'none',
                    }}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
                <div class="work-card__body">
                  <div class="work-card__meta">
                    <span>{work.index}</span>
                    <span>{work.year}</span>
                  </div>
                  <h3 class="work-card__title">{work.title[store.locale()]}</h3>
                  <p class="work-card__desc">{work.medium[store.locale()]}</p>
                  <p class="work-card__desc">{work.description[store.locale()]}</p>
                </div>
              </article>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
