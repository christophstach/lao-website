import { PORTFOLIO_WORKS } from '../content/works';
import { usePortfolioStore } from '../store/portfolio-store';
import { Photo } from './Photo';

const FEATURED_ID = 'study-03';
const featured = PORTFOLIO_WORKS.find((w) => w.id === FEATURED_ID);

export function StudioSection() {
  const store = usePortfolioStore();
  return (
    <section id="studio" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{store.copy().sections.studio.index}</span>
            <h2 class="section__title">{store.copy().sections.studio.title}</h2>
          </div>
          <p class="section__intro">{store.copy().sections.studio.intro}</p>
        </div>

        <div class="gallery-feature">
          <Photo
            class="gallery-feature__image gallery-feature__image--portrait"
            src={featured?.image ?? '/images/studio-canvas.jpg'}
            slot="feature"
            alt={featured?.alt[store.locale()] ?? ''}
            width="928"
            height="1152"
          />
          <div>
            <blockquote class="statement-quote">{store.copy().sections.studio.quote}</blockquote>
            <p class="work-card__desc">{store.copy().sections.studio.body}</p>
            <div class="stack-top">
              <button
                type="button"
                class="control-pill"
                onClick={() => {
                  store.setLightboxId(FEATURED_ID);
                }}
              >
                {store.copy().sections.studio.cta}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
