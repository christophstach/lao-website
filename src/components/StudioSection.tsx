import { PORTFOLIO_WORKS } from '../domain/content';
import type { PortfolioStore } from '../runtime/state';

interface StudioSectionProps {
  readonly store: PortfolioStore;
}

const FEATURED_ID = 'study-03';
const featured = PORTFOLIO_WORKS.find((w) => w.id === FEATURED_ID);

export function StudioSection(props: StudioSectionProps) {
  return (
    <section id="studio" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{props.store.copy().sections.studio.index}</span>
            <h2 class="section__title">{props.store.copy().sections.studio.title}</h2>
          </div>
          <p class="section__intro">{props.store.copy().sections.studio.intro}</p>
        </div>

        <div class="gallery-feature">
          <img
            class="gallery-feature__image gallery-feature__image--portrait"
            src={featured?.image ?? '/images/studio-canvas.jpg'}
            alt={featured?.alt[props.store.locale()] ?? ''}
            width="928"
            height="1152"
            loading="lazy"
            decoding="async"
          />
          <div>
            <blockquote class="statement-quote">
              {props.store.copy().sections.studio.quote}
            </blockquote>
            <p class="work-card__desc">{props.store.copy().sections.studio.body}</p>
            <div class="stack-top">
              <button
                type="button"
                class="control-pill"
                onClick={() => props.store.setLightboxId(FEATURED_ID)}
              >
                {props.store.copy().sections.studio.cta}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
