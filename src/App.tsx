import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Lightbox } from './components/Lightbox';
import { MenuOverlay } from './components/MenuOverlay';
import { MovementSection } from './components/MovementSection';
import { StudioSection } from './components/StudioSection';
import { createPortfolioStore } from './runtime/state';

import './styles/global.css';

export default function App() {
  const store = createPortfolioStore();

  return (
    <>
      <a class="skip-link" href="#main-content">
        {store.copy().skipToContent}
      </a>

      <Header store={store} />
      <MenuOverlay store={store} />

      <main id="main-content" tabindex="-1">
        <Hero store={store} />
        <MovementSection store={store} />
        <StudioSection store={store} />
        <GallerySection store={store} />
        <AboutSection store={store} />
        <ContactSection store={store} />
      </main>

      <Footer store={store} />
      <Lightbox store={store} />
    </>
  );
}
