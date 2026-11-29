import { For } from 'solid-js';

import { PORTFOLIO_WORKS } from '../content/works';
import { usePortfolioStore } from '../store/portfolio-store';
import { Photo } from './Photo';

const heroAlt = PORTFOLIO_WORKS.find((w) => w.image === '/images/hero-movement.jpg')?.alt;

export function Hero() {
  const store = usePortfolioStore();
  return (
    <section id="home" class="hero">
      <div class="container hero__grid">
        <div>
          <div class="hero__eyebrow">
            <span>01</span>
            <span aria-hidden="true">—</span>
            <span>{store.copy().hero.eyebrow}</span>
          </div>

          <h1 class="hero__title">
            María
            <br />
            <span class="hero__title-italic">de la O</span>
          </h1>

          <p class="hero__subtitle">{store.copy().hero.subtitle}</p>

          <div class="hero__links">
            <For each={store.copy().hero.links}>
              {(link) => (
                <a class="directional-link" href={link.href}>
                  {link.label}
                </a>
              )}
            </For>
          </div>
        </div>

        <figure class="hero__plate">
          <Photo
            src="/images/hero-movement.jpg"
            slot="hero"
            alt={heroAlt?.[store.locale()] ?? ''}
            width="928"
            height="1152"
            priority
          />
          <figcaption class="hero__caption">
            <span>{store.copy().hero.plateCaption}</span>
            <span>La O</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
