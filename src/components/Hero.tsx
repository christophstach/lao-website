import { For } from 'solid-js';

import { PORTFOLIO_WORKS } from '../domain/content';
import type { PortfolioStore } from '../runtime/state';

interface HeroProps {
  readonly store: PortfolioStore;
}

const heroAlt = PORTFOLIO_WORKS.find((w) => w.image === '/images/hero-movement.jpg')?.alt;

export function Hero(props: HeroProps) {
  return (
    <section id="home" class="hero">
      <div class="container hero__grid">
        <div>
          <div class="hero__eyebrow">
            <span>01</span>
            <span aria-hidden="true">—</span>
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
                <a class="directional-link" href={link.href}>
                  {link.label}
                </a>
              )}
            </For>
          </div>
        </div>

        <figure class="hero__plate">
          <img
            src="/images/hero-movement.jpg"
            alt={heroAlt?.[props.store.locale()] ?? ''}
            width="928"
            height="1152"
            fetchpriority="high"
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
