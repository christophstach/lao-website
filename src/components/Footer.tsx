import type { PortfolioStore } from '../runtime/state';

interface FooterProps {
  readonly store: PortfolioStore;
}

export function Footer(props: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <span>© {year} María de la O (La O)</span>
        <span>{props.store.copy().footer.tagline}</span>
        <a class="directional-link" href="#home">
          {props.store.copy().footer.top}
        </a>
      </div>
    </footer>
  );
}
