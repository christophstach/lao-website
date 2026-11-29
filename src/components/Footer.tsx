import type { PortfolioStore } from '../runtime/state';

interface FooterProps {
  readonly store: PortfolioStore;
}

export function Footer(props: FooterProps) {
  return (
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <span>© {new Date().getFullYear()} María de la O (La O)</span>
        <span>
          {props.store.locale() === 'en'
            ? 'Ballet · Contemporary Dance · Visual Art · Art Gallery'
            : 'Ballet · Danza Contemporánea · Arte Visual · Galería de Arte'}
        </span>
        <a class="directional-link" href="#home">
          Top ↑
        </a>
      </div>
    </footer>
  );
}
