import { For } from 'solid-js';

import type { PortfolioStore } from '../runtime/state';

interface AboutSectionProps {
  readonly store: PortfolioStore;
}

export function AboutSection(props: AboutSectionProps) {
  return (
    <section id="about" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{props.store.copy().sections.about.index}</span>
            <h2 class="section__title">{props.store.copy().sections.about.title}</h2>
          </div>
        </div>

        <div class="about-grid">
          <div>
            <blockquote class="statement-quote">
              {props.store.copy().sections.about.quote}
            </blockquote>
            <p class="hero__subtitle">{props.store.copy().sections.about.bio}</p>
          </div>

          <div class="practice-list">
            <For each={props.store.copy().sections.about.practices}>
              {(practice) => (
                <div class="practice-card">
                  <div class="practice-card__label">{practice().label}</div>
                  <h3 class="practice-card__title">{practice().title}</h3>
                  <p class="practice-card__text">{practice().text}</p>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
    </section>
  );
}
