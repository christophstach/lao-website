import type { PortfolioStore } from '../runtime/state';

interface StudioSectionProps {
  readonly store: PortfolioStore;
}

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
            class="gallery-feature__image"
            style={{ 'aspect-ratio': '4 / 5' }}
            src="/images/studio-canvas.jpg"
            alt="Mixed-media abstract choreographic canvas on raw Belgian linen"
            loading="lazy"
          />
          <div>
            <blockquote class="statement-quote">
              {props.store.locale() === 'en'
                ? '“Every brushstroke carries the tempo of an adagio or the sudden suspension of a turn.”'
                : '«Cada pincelada conserva el tempo de un adagio o la suspensión exacta de un giro.»'}
            </blockquote>
            <p class="work-card__desc">
              {props.store.locale() === 'en'
                ? 'Working directly on the floor with raw Belgian linen, mineral earth pigments, and charcoal, La O translates choreographic scores into tactile visual works.'
                : 'Trabajando directamente sobre el suelo con lino belga crudo, pigmentos minerales y carbón, La O traduce partituras coreográficas en obra plástica.'}
            </p>
            <div style={{ 'margin-top': 'var(--space-6)' }}>
              <button
                type="button"
                class="control-pill"
                onClick={() => props.store.setLightboxIndex(2)}
              >
                {props.store.locale() === 'en' ? 'Inspect Plate 03 →' : 'Inspeccionar Lámina 03 →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
