import { For } from 'solid-js';

import { PORTFOLIO_WORKS } from '../domain/content';
import type { Discipline } from '../domain/schemas';
import type { PortfolioStore } from '../runtime/state';

interface MovementSectionProps {
  readonly store: PortfolioStore;
}

const DISCIPLINES: readonly Discipline[] = ['all', 'ballet', 'contemporary', 'visual', 'gallery'];

export function MovementSection(props: MovementSectionProps) {
  const openPlate = (id: string) => {
    const idx = PORTFOLIO_WORKS.findIndex((work) => work.id === id);
    if (idx >= 0) {
      props.store.setLightboxIndex(idx);
    }
  };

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

        <div class="filter-bar" role="group" aria-label="Filter works by discipline">
          <For each={DISCIPLINES}>
            {(item) => (
              <button
                type="button"
                class="filter-btn"
                aria-pressed={props.store.discipline() === item()}
                onClick={() => props.store.setDiscipline(item())}
              >
                {props.store.copy().filters[item()]}
              </button>
            )}
          </For>
        </div>

        <div class="works-grid">
          <For each={props.store.filteredWorks()}>
            {(work) => (
              <article class="work-card">
                <button
                  type="button"
                  class={`work-card__media ${work().portrait ? 'work-card__media--portrait' : ''}`}
                  onClick={() => openPlate(work().id)}
                  aria-label={`Inspect ${work().title[props.store.locale()]}`}
                >
                  <img src={work().image} alt={work().title[props.store.locale()]} loading="lazy" />
                </button>
                <div class="work-card__body">
                  <div class="work-card__meta">
                    <span>{work().index}</span>
                    <span>{work().year}</span>
                  </div>
                  <h3 class="work-card__title">{work().title[props.store.locale()]}</h3>
                  <p class="work-card__desc">{work().medium[props.store.locale()]}</p>
                  <p class="work-card__desc">{work().description[props.store.locale()]}</p>
                </div>
              </article>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
