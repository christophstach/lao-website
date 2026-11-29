import { For } from 'solid-js';

import type { PortfolioStore } from '../runtime/state';

interface HeroProps {
  readonly store: PortfolioStore;
}

export function Hero(props: HeroProps) {
  return (
    <section id="home" class="hero">
      <div class="container hero__grid">
        <div>
          <div class="hero__eyebrow">
            <span>01</span>
            <span>—</span>
            <span>{props.store.copy().hero.eyebrow}</span>
          </div>

          <h1 class="hero__title">
            María
            <br />
            <span class="hero__title-italic">de la O</span>
          </h1>

          <p class="hero__subtitle">{props.store.copy().hero.subtitle}</p>

          <div class="hero__links">
            <For each={props.store.copy().hero.links}>
              {(link) => (
                <a class="directional-link" href={link().href}>
                  {link().label}
                </a>
              )}
            </For>
          </div>
        </div>

        <figure class="hero__plate" style={{ margin: 0 }}>
          <img
            src="/images/hero-movement.jpg"
            alt="Sculptural flowing silk shadow across warm limestone wall"
          />
          <figcaption class="hero__caption">
            <span>{props.store.copy().hero.plateCaption}</span>
            <span>La O</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
