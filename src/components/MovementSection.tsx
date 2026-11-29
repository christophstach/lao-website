import { For } from 'solid-js';

import type { Discipline } from '../domain/schemas';
import type { PortfolioStore } from '../runtime/state';

interface MovementSectionProps {
  readonly store: PortfolioStore;
}

const DISCIPLINES: ReadonlyArray<Discipline> = [
  'all',
  'ballet',
  'contemporary',
  'visual',
  'gallery',
];

export function MovementSection(props: MovementSectionProps) {
  return (
    <section id="movement" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{props.store.copy().sections.movement.index}</span>
            <h2 class="section__title">{props.store.copy().sections.movement.title}</h2>
          </div>
          <p class="section__intro">{props.store.copy().sections.movement.intro}</p>
        </div>

        <fieldset class="filter-bar">
          <legend class="visually-hidden">{props.store.copy().a11y.filterWorks}</legend>
          <For each={DISCIPLINES}>
            {(item) => (
              <button
                type="button"
                class="filter-btn"
                aria-pressed={props.store.discipline() === item ? 'true' : 'false'}
                onClick={() => props.store.setDiscipline(item)}
              >
                {props.store.copy().filters[item]}
              </button>
            )}
          </For>
        </fieldset>

        <div class="works-grid" aria-live="polite">
          <For each={props.store.filteredWorks()}>
            {(work) => (
              <article class="work-card">
                <button
                  type="button"
                  class={['work-card__media', { 'work-card__media--portrait': work.portrait }]}
                  onClick={() => props.store.setLightboxId(work.id)}
                  aria-label={`${props.store.copy().a11y.inspect}: ${work.title[props.store.locale()]}`}
                >
                  <img
                    src={work.image}
                    alt={work.alt[props.store.locale()]}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
                <div class="work-card__body">
                  <div class="work-card__meta">
                    <span>{work.index}</span>
                    <span>{work.year}</span>
                  </div>
                  <h3 class="work-card__title">{work.title[props.store.locale()]}</h3>
                  <p class="work-card__desc">{work.medium[props.store.locale()]}</p>
                  <p class="work-card__desc">{work.description[props.store.locale()]}</p>
                </div>
              </article>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
