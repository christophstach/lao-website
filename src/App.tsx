import { useHead } from '@solidjs/web';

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
import { THEME_COLOR } from './domain/preferences';
import { PortfolioContext, createPortfolioStore } from './runtime/state';

import './styles/global.css';

export default function App() {
  const store = createPortfolioStore();

  // Head tags in the visitor's language and theme: server-rendered, updated on toggle.
  useHead(() => {
    const meta = store.copy().meta;
    return [
      { tag: 'title', props: { children: meta.title } },
      { tag: 'meta', props: { name: 'description', content: meta.description } },
      { tag: 'meta', props: { property: 'og:title', content: meta.ogTitle } },
      { tag: 'meta', props: { property: 'og:description', content: meta.ogDescription } },
      { tag: 'meta', props: { property: 'og:locale', content: meta.ogLocale } },
      { tag: 'meta', props: { name: 'theme-color', content: THEME_COLOR[store.theme()] } },
    ];
  });

  return (
    <PortfolioContext value={store}>
      <a class="skip-link" href="#main-content">
        {store.copy().skipToContent}
      </a>

      <Header />
      <MenuOverlay />

      <main id="main-content" tabindex="-1">
        <Hero />
        <MovementSection />
        <StudioSection />
        <GallerySection />
        <AboutSection />
        <ContactSection />
      </main>

      <Footer />
      <Lightbox />
    </PortfolioContext>
  );
}
