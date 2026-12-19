import { usePortfolioStore } from '../store/portfolio-store';

export function Footer() {
  const store = usePortfolioStore();
  const year = new Date().getFullYear();
  return (
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <span>© {year} María de la O (La O)</span>
        <span>{store.copy().footer.tagline}</span>
        <a class="directional-link" href={`${store.localePath(store.locale())}#home`}>
          {store.copy().footer.top}
        </a>
      </div>
    </footer>
  );
}
