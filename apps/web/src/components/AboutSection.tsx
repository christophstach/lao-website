import { For } from 'solid-js';

import { usePortfolioStore } from '../store/portfolio-store';

export function AboutSection() {
  const store = usePortfolioStore();
  return (
    <section id="about" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{store.copy().sections.about.index}</span>
            <h2 class="section__title">{store.copy().sections.about.title}</h2>
          </div>
        </div>

        <div class="about-grid">
          <div>
            <blockquote class="statement-quote">{store.copy().sections.about.quote}</blockquote>
            <p class="hero__subtitle">{store.copy().sections.about.bio}</p>
          </div>

          <div class="practice-list">
            <For each={store.copy().sections.about.practices}>
              {(practice) => (
                <div class="practice-card">
                  <div class="practice-card__label">{practice.label}</div>
                  <h3 class="practice-card__title">{practice.title}</h3>
                  <p class="practice-card__text">{practice.text}</p>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
    </section>
  );
}
